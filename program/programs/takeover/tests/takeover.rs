//! These mostly try to break the program: take somebody else's stake, take
//! one out twice, win a vote with tokens that are not there, or find a state
//! in which a staker cannot leave.

#![allow(
    clippy::unwrap_used,
    clippy::expect_used,
    clippy::panic,
    clippy::arithmetic_side_effects
)] // tests may panic

use anchor_lang::{
    prelude::Clock, prelude::Pubkey, AccountDeserialize, InstructionData, ToAccountMetas,
};
use litesvm::LiteSVM;
use solana_address::Address;
use solana_instruction::{AccountMeta, Instruction};
use solana_keypair::Keypair;
use solana_message::Message;
use solana_signer::Signer;
use solana_transaction::Transaction;
use takeover::{accounts as acc, instruction as ixs, Pool, Proposal, Stake};

const TOKEN: Address = Address::from_str_const("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
const TOKEN_2022: Address = Address::from_str_const("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");
const SUPPLY: u64 = 1_000_000;
const DAY: i64 = 86_400;

fn pid() -> Address {
    a(&takeover::ID)
}
fn p(x: &Address) -> Pubkey {
    Pubkey::new_from_array(x.to_bytes())
}
fn a(x: &Pubkey) -> Address {
    Address::new_from_array(x.to_bytes())
}
fn pda(seeds: &[&[u8]]) -> Address {
    Address::find_program_address(seeds, &pid()).0
}
fn ix(metas: Vec<anchor_lang::prelude::AccountMeta>, data: Vec<u8>) -> Instruction {
    let accounts = metas
        .into_iter()
        .map(|m| AccountMeta {
            pubkey: a(&m.pubkey),
            is_signer: m.is_signer,
            is_writable: m.is_writable,
        })
        .collect();
    Instruction {
        program_id: pid(),
        accounts,
        data,
    }
}

struct World {
    svm: LiteSVM,
    mint: Address,
    program: Address,
}

/// A mint account as the token program lays it out, with any extensions after.
fn mint_bytes(supply: u64, printer: bool, freezer: bool, extensions: &[(u16, usize)]) -> Vec<u8> {
    let mut d = Vec::new();
    for (on, rest) in [(printer, true), (freezer, false)] {
        d.extend_from_slice(&u32::from(on).to_le_bytes());
        d.extend_from_slice(&[if on { 7 } else { 0 }; 32]);
        if rest {
            d.extend_from_slice(&supply.to_le_bytes());
            d.push(6); // decimals
            d.push(1); // initialised
        }
    }
    if !extensions.is_empty() {
        d.resize(165, 0);
        d.push(1); // a mint, not an account
        for (kind, len) in extensions {
            d.extend_from_slice(&kind.to_le_bytes());
            d.extend_from_slice(&(*len as u16).to_le_bytes());
            d.extend_from_slice(&vec![0u8; *len]);
        }
    }
    d
}

impl World {
    fn with(program: Address, mint_data: Vec<u8>) -> World {
        let mut svm = LiteSVM::new();
        svm.add_program_from_file(pid(), "../../target/deploy/takeover.so")
            .expect("build the program first");
        let mint = Keypair::new().pubkey();
        let mut w = World { svm, mint, program };
        w.put(mint, program, mint_data);
        w.set_clock(1_000, 1_800_000_000);
        w
    }
    fn new(program: Address) -> World {
        let mut w = Self::with(program, mint_bytes(SUPPLY, false, false, &[]));
        w.open_pool().expect("an ordinary token is fine");
        w
    }
    fn put(&mut self, at: Address, owner: Address, data: Vec<u8>) {
        let account = solana_account::Account {
            lamports: 10_000_000,
            data,
            owner,
            executable: false,
            rent_epoch: 0,
        };
        self.svm.set_account(at, account).unwrap();
    }
    fn set_clock(&mut self, slot: u64, unix_timestamp: i64) {
        self.svm.set_sysvar(&Clock {
            slot,
            unix_timestamp,
            ..Clock::default()
        });
    }
    fn clock(&self) -> Clock {
        self.svm.get_sysvar::<Clock>()
    }
    fn later(&mut self, seconds: i64) {
        let c = self.clock();
        self.set_clock(c.slot + 1, c.unix_timestamp + seconds);
    }
    fn send(&mut self, list: &[Instruction], who: &Keypair) -> Result<(), String> {
        self.svm.expire_blockhash();
        let mut tx = Transaction::new_unsigned(Message::new(list, Some(&who.pubkey())));
        tx.sign(&[who], self.svm.latest_blockhash());
        self.svm
            .send_transaction(tx)
            .map(|_| ())
            .map_err(|e| format!("{:?} {}", e.err, e.meta.logs.join("\n")))
    }

    // where things are
    fn pool(&self) -> Address {
        pda(&[b"pool", self.mint.as_ref()])
    }
    fn vault(&self) -> Address {
        pda(&[b"vault", self.mint.as_ref()])
    }
    fn stake_of(&self, who: &Address) -> Address {
        pda(&[b"stake", self.pool().as_ref(), who.as_ref()])
    }
    fn proposal(&self, n: u64) -> Address {
        pda(&[b"proposal", self.pool().as_ref(), &n.to_le_bytes()])
    }
    fn wallet_token(&self, who: &Address) -> Address {
        // any account will do, so not an associated one
        Address::find_program_address(&[b"tokens", who.as_ref(), self.mint.as_ref()], &TOKEN).0
    }

    // what is in them
    fn read<T: AccountDeserialize>(&self, at: Address) -> T {
        T::try_deserialize(&mut self.svm.get_account(&at).unwrap().data.as_slice()).unwrap()
    }
    fn tokens(&self, at: Address) -> u64 {
        u64::from_le_bytes(
            self.svm.get_account(&at).unwrap().data[64..72]
                .try_into()
                .unwrap(),
        )
    }
    fn supply(&self) -> u64 {
        u64::from_le_bytes(
            self.svm.get_account(&self.mint).unwrap().data[36..44]
                .try_into()
                .unwrap(),
        )
    }

    /// Somebody with this many tokens and an empty stake record.
    fn person(&mut self, tokens: u64) -> Keypair {
        let k = Keypair::new();
        self.svm.airdrop(&k.pubkey(), 10_000_000_000).unwrap();
        let mut d = Vec::new();
        d.extend_from_slice(self.mint.as_ref());
        d.extend_from_slice(k.pubkey().as_ref());
        d.extend_from_slice(&tokens.to_le_bytes());
        d.extend_from_slice(&[0u8; 36]);
        d.push(1);
        d.resize(165, 0);
        self.put(self.wallet_token(&k.pubkey()), self.program, d);
        let open = ix(
            acc::OpenStake {
                owner: p(&k.pubkey()),
                pool: p(&self.pool()),
                stake: p(&self.stake_of(&k.pubkey())),
                system_program: anchor_lang::system_program::ID,
            }
            .to_account_metas(None),
            ixs::OpenStake {}.data(),
        );
        if self.svm.get_account(&self.pool()).is_some() {
            self.send(&[open], &k).unwrap();
        }
        k
    }

    fn open_pool(&mut self) -> Result<(), String> {
        let payer = Keypair::new();
        self.svm.airdrop(&payer.pubkey(), 10_000_000_000).unwrap();
        let open = ix(
            acc::OpenPool {
                payer: p(&payer.pubkey()),
                mint: p(&self.mint),
                pool: p(&self.pool()),
                vault: p(&self.vault()),
                token_program: p(&self.program),
                system_program: anchor_lang::system_program::ID,
            }
            .to_account_metas(None),
            ixs::OpenPool {}.data(),
        );
        self.send(&[open], &payer)
    }
    fn moving(&self, who: &Address, proposal: Option<u64>) -> acc::MoveStake {
        acc::MoveStake {
            owner: p(who),
            pool: p(&self.pool()),
            stake: p(&self.stake_of(who)),
            mint: p(&self.mint),
            vault: p(&self.vault()),
            owner_token: p(&self.wallet_token(who)),
            proposal: proposal.map(|n| p(&self.proposal(n))),
            token_program: p(&self.program),
        }
    }
    fn stake_ix(&self, who: &Address, amount: u64, proposal: Option<u64>) -> Instruction {
        ix(
            self.moving(who, proposal).to_account_metas(None),
            ixs::Stake { amount }.data(),
        )
    }
    fn unstake_ix(&self, who: &Address, amount: u64, proposal: Option<u64>) -> Instruction {
        ix(
            self.moving(who, proposal).to_account_metas(None),
            ixs::Unstake { amount }.data(),
        )
    }
    fn vote(&self, who: &Address, n: u64) -> acc::Vote {
        acc::Vote {
            owner: p(who),
            pool: p(&self.pool()),
            stake: p(&self.stake_of(who)),
            proposal: p(&self.proposal(n)),
        }
    }
    fn stake(&mut self, who: &Keypair, amount: u64, proposal: Option<u64>) -> Result<(), String> {
        let i = self.stake_ix(&who.pubkey(), amount, proposal);
        self.send(&[i], who)
    }
    fn unstake(&mut self, who: &Keypair, amount: u64, proposal: Option<u64>) -> Result<(), String> {
        let i = self.unstake_ix(&who.pubkey(), amount, proposal);
        self.send(&[i], who)
    }
    fn back_ix(&self, who: &Address, n: u64) -> Instruction {
        ix(
            self.vote(who, n).to_account_metas(None),
            ixs::Back {}.data(),
        )
    }
    fn unback_ix(&self, who: &Address, n: u64) -> Instruction {
        ix(
            self.vote(who, n).to_account_metas(None),
            ixs::Unback {}.data(),
        )
    }
    fn back(&mut self, who: &Keypair, n: u64) -> Result<(), String> {
        let i = self.back_ix(&who.pubkey(), n);
        self.send(&[i], who)
    }
    fn unback(&mut self, who: &Keypair, n: u64) -> Result<(), String> {
        let i = self.unback_ix(&who.pubkey(), n);
        self.send(&[i], who)
    }
    fn propose(&mut self, who: &Keypair, days: u8) -> Result<u64, String> {
        let n = self.read::<Pool>(self.pool()).proposals;
        let i = ix(
            acc::Propose {
                proposer: p(&who.pubkey()),
                pool: p(&self.pool()),
                mint: p(&self.mint),
                proposer_token: p(&self.wallet_token(&who.pubkey())),
                proposal: p(&self.proposal(n)),
                token_program: p(&self.program),
                system_program: anchor_lang::system_program::ID,
            }
            .to_account_metas(None),
            ixs::Propose { days }.data(),
        );
        self.send(&[i], who).map(|_| n)
    }
    fn settle(&mut self, who: &Keypair, n: u64) -> Result<(), String> {
        let s = acc::Settle {
            pool: p(&self.pool()),
            proposal: p(&self.proposal(n)),
        };
        self.send(&[ix(s.to_account_metas(None), ixs::Settle {}.data())], who)
    }
    fn close(&mut self, who: &Keypair) -> Result<(), String> {
        let c = acc::CloseStake {
            owner: p(&who.pubkey()),
            stake: p(&self.stake_of(&who.pubkey())),
        };
        self.send(
            &[ix(c.to_account_metas(None), ixs::CloseStake {}.data())],
            who,
        )
    }
    fn passed(&self, n: u64) -> bool {
        self.read::<Proposal>(self.proposal(n)).passed_at.is_some()
    }
}

#[track_caller]
fn refused(r: Result<impl Sized, String>, why: &str) {
    match r {
        Ok(_) => panic!("should have been refused: {why}"),
        Err(e) => assert!(e.contains(why), "refused, but not for {why}: {e}"),
    }
}

#[test]
fn stakes_go_in_and_come_back_to_the_same_wallet() {
    for program in [TOKEN, TOKEN_2022] {
        let mut w = World::new(program);
        let ann = w.person(1_000);
        w.stake(&ann, 600, None).unwrap();
        assert_eq!(w.tokens(w.vault()), 600);
        assert_eq!(w.read::<Pool>(w.pool()).total_staked, 600);
        w.later(1);
        w.unstake(&ann, 250, None).unwrap();
        w.unstake(&ann, 350, None).unwrap();
        assert_eq!(w.tokens(w.wallet_token(&ann.pubkey())), 1_000);
        refused(w.unstake(&ann, 1, None), "NotThatMuch");
        w.close(&ann).unwrap();
        assert!(w
            .svm
            .get_account(&w.stake_of(&ann.pubkey()))
            .is_none_or(|x| x.lamports == 0));
    }
}

#[test]
fn nobody_can_take_another_persons_stake() {
    let mut w = World::new(TOKEN);
    let (ann, bob) = (w.person(1_000), w.person(1_000));
    w.stake(&ann, 900, None).unwrap();
    w.stake(&bob, 100, None).unwrap();
    w.later(1);

    refused(w.unstake(&bob, 101, None), "NotThatMuch");
    // Ann's record, signed by Bob.
    let mut m = w.moving(&bob.pubkey(), None);
    m.stake = p(&w.stake_of(&ann.pubkey()));
    let i = ix(
        m.to_account_metas(None),
        ixs::Unstake { amount: 900 }.data(),
    );
    refused(w.send(&[i], &bob), "ConstraintSeeds");
    // Ann named as owner, but not signing.
    let mut m = w.moving(&ann.pubkey(), None).to_account_metas(None);
    m[0].is_signer = false;
    refused(
        w.send(&[ix(m, ixs::Unstake { amount: 900 }.data())], &bob),
        "AccountNotSigner",
    );
    // Ann's own unstake, paid to Bob: a hostile page could ask her to sign it.
    let mut m = w.moving(&ann.pubkey(), None);
    m.owner_token = p(&w.wallet_token(&bob.pubkey()));
    refused(
        w.send(
            &[ix(
                m.to_account_metas(None),
                ixs::Unstake { amount: 900 }.data(),
            )],
            &ann,
        ),
        "ConstraintTokenOwner",
    );
    // The vault as both sides of a stake, to be credited for nothing.
    let mut m = w.moving(&bob.pubkey(), None);
    m.owner_token = p(&w.vault());
    refused(
        w.send(
            &[ix(
                m.to_account_metas(None),
                ixs::Stake { amount: 100 }.data(),
            )],
            &bob,
        ),
        "Constraint",
    );
    // A vault of his own.
    let mut m = w.moving(&bob.pubkey(), None);
    m.vault = p(&w.wallet_token(&bob.pubkey()));
    refused(
        w.send(
            &[ix(
                m.to_account_metas(None),
                ixs::Stake { amount: 100 }.data(),
            )],
            &bob,
        ),
        "Constraint",
    );
    // A made-up token program.
    let mut m = w.moving(&bob.pubkey(), None);
    m.token_program = p(&pid());
    refused(
        w.send(
            &[ix(
                m.to_account_metas(None),
                ixs::Stake { amount: 100 }.data(),
            )],
            &bob,
        ),
        "InvalidProgramId",
    );
    assert_eq!(w.tokens(w.vault()), 1_000);
}

#[test]
fn a_pool_of_another_token_is_no_use_here() {
    let mut w = World::new(TOKEN);
    let ann = w.person(1_000);
    w.stake(&ann, 1_000, None).unwrap();
    // The same wallet makes a worthless token and stakes that.
    let real = w.mint;
    let fake = Keypair::new().pubkey();
    w.put(fake, TOKEN, mint_bytes(SUPPLY, false, false, &[]));
    w.mint = fake;
    w.open_pool().unwrap();
    let eve = w.person(SUPPLY);
    w.stake(&eve, 500_000, None).unwrap();
    w.later(1);
    let fake_pool = w.pool();
    let fake_stake = w.stake_of(&eve.pubkey());
    w.mint = real;
    let real_token = w.wallet_token(&eve.pubkey());
    let mut d = w
        .svm
        .get_account(&w.wallet_token(&ann.pubkey()))
        .unwrap()
        .data;
    d[32..64].copy_from_slice(eve.pubkey().as_ref());
    w.put(real_token, TOKEN, d);
    let mut m = w.moving(&eve.pubkey(), None);
    m.stake = p(&fake_stake);
    refused(
        w.send(
            &[ix(
                m.to_account_metas(None),
                ixs::Unstake { amount: 1_000 }.data(),
            )],
            &eve,
        ),
        "ConstraintSeeds",
    );
    m = w.moving(&eve.pubkey(), None);
    m.stake = p(&fake_stake);
    m.pool = p(&fake_pool);
    refused(
        w.send(
            &[ix(
                m.to_account_metas(None),
                ixs::Unstake { amount: 1_000 }.data(),
            )],
            &eve,
        ),
        "ConstraintSeeds",
    );
    // Nor do its votes count for a proposal over here.
    let bob = w.person(10_000);
    let n = w.propose(&bob, 3).unwrap();
    let mut v = w.vote(&eve.pubkey(), n);
    v.stake = p(&fake_stake);
    v.pool = p(&fake_pool);
    refused(
        w.send(&[ix(v.to_account_metas(None), ixs::Back {}.data())], &eve),
        "Constraint",
    );
}

#[test]
fn proposing_burns_one_percent_and_never_gives_it_back() {
    let mut w = World::new(TOKEN_2022);
    let ann = w.person(25_000);
    refused(w.propose(&ann, 4), "BadWindow");
    refused(w.propose(&ann, 0), "BadWindow");
    let start = w.clock().unix_timestamp;
    let n = w.propose(&ann, 7).unwrap();
    assert_eq!(w.supply(), SUPPLY - 10_000);
    assert_eq!(w.tokens(w.wallet_token(&ann.pubkey())), 15_000);
    let x: Proposal = w.read(w.proposal(n));
    assert_eq!(
        (x.burned, x.ends_at - start, x.proposer),
        (10_000, 7 * DAY, p(&ann.pubkey()))
    );
    // One percent of what is left by then.
    w.propose(&ann, 30).unwrap();
    assert_eq!(w.supply(), 990_000 - 9_900);
    // Not enough for a third, and nothing half done.
    let before = w.supply();
    refused(w.propose(&ann, 3), "insufficient funds");
    assert_eq!(
        (w.supply(), w.read::<Pool>(w.pool()).proposals),
        (before, 2)
    );
    // Nor with tokens that are staked, or somebody else's.
    let bob = w.person(100);
    let i = ix(
        acc::Propose {
            proposer: p(&bob.pubkey()),
            pool: p(&w.pool()),
            mint: p(&w.mint),
            proposer_token: p(&w.wallet_token(&ann.pubkey())),
            proposal: p(&w.proposal(2)),
            token_program: p(&w.program),
            system_program: anchor_lang::system_program::ID,
        }
        .to_account_metas(None),
        ixs::Propose { days: 3 }.data(),
    );
    refused(w.send(&[i], &bob), "ConstraintTokenOwner");
}

#[test]
fn it_passes_the_moment_it_reaches_sixty_nine_percent() {
    let mut w = World::new(TOKEN);
    let (ann, bob, cat) = (w.person(20_000), w.person(68), w.person(32));
    let n = w.propose(&ann, 3).unwrap();
    w.stake(&bob, 68, None).unwrap();
    w.stake(&cat, 32, None).unwrap();
    w.back(&bob, n).unwrap();
    assert!(!w.passed(n), "68 of 100 is not enough");
    refused(w.settle(&cat, n), "NotWon");
    w.later(1);
    // One leaves who was not for it: 68 of 98 is.
    w.unstake(&cat, 2, None).unwrap();
    assert!(!w.passed(n));
    w.settle(&cat, n).unwrap();
    let x: Proposal = w.read(w.proposal(n));
    assert!(x.passed_at.is_some() && x.pass_number == 1);
    refused(w.settle(&cat, n), "NotOpen");
    // Everybody can still leave, and the result stands.
    w.unstake(&bob, 68, Some(n)).unwrap();
    w.unstake(&cat, 30, None).unwrap();
    assert!(w.passed(n) && w.tokens(w.vault()) == 0);
}

#[test]
fn a_vote_is_the_stake_behind_it() {
    let mut w = World::new(TOKEN);
    let (ann, bob, cat) = (w.person(50_000), w.person(1_000), w.person(1_000));
    let n = w.propose(&ann, 3).unwrap();
    let m = w.propose(&ann, 3).unwrap();
    refused(w.back(&bob, n), "NothingStaked");
    w.stake(&bob, 100, None).unwrap();
    w.stake(&cat, 1_000, None).unwrap();
    w.back(&bob, n).unwrap();
    let yes = |w: &World, n: u64| w.read::<Proposal>(w.proposal(n)).yes;
    refused(w.back(&bob, n), "AlreadyBacking");
    refused(w.back(&bob, m), "AlreadyBacking");
    // The proposal can be neither left out nor swapped to dodge the count.
    refused(w.stake(&bob, 1, None), "WrongProposal");
    refused(w.stake(&bob, 1, Some(m)), "WrongProposal");
    w.later(1);
    refused(w.unstake(&bob, 1, None), "WrongProposal");
    refused(w.unstake(&bob, 1, Some(m)), "WrongProposal");
    refused(w.unback(&bob, m), "WrongProposal");
    w.stake(&bob, 50, Some(n)).unwrap();
    assert_eq!(yes(&w, n), 150);
    w.later(1);
    w.unstake(&bob, 40, Some(n)).unwrap();
    assert_eq!(yes(&w, n), 110);
    // Changing sides, in one go.
    let both = [w.unback_ix(&bob.pubkey(), n), w.back_ix(&bob.pubkey(), m)];
    w.send(&both, &bob).unwrap();
    assert_eq!((yes(&w, n), yes(&w, m)), (0, 110));
    // Leaving entirely takes the whole vote, and it cannot be used again.
    w.unstake(&bob, 110, Some(m)).unwrap();
    assert_eq!(yes(&w, m), 0);
    w.close(&bob).unwrap();
    // Adding to a stake that is behind one can be what wins it.
    let dan = w.person(100_000);
    w.stake(&dan, 100, None).unwrap();
    w.back(&dan, n).unwrap();
    assert!(!w.passed(n));
    w.stake(&dan, 90_000, Some(n)).unwrap();
    assert!(w.passed(n));
}

#[test]
fn borrowed_tokens_cannot_win() {
    let mut w = World::new(TOKEN);
    let (ann, bob) = (w.person(20_000), w.person(1_000));
    w.stake(&bob, 1_000, None).unwrap();
    let n = w.propose(&ann, 3).unwrap();
    // Somebody who has to give them back before the transaction ends.
    let eve = w.person(900_000);
    let e = eve.pubkey();
    let loan = [
        w.stake_ix(&e, 900_000, None),
        w.back_ix(&e, n),
        w.unstake_ix(&e, 900_000, Some(n)),
    ];
    refused(w.send(&loan, &eve), "SameSlot");
    assert!(!w.passed(n) && w.tokens(w.vault()) == 1_000);
    // Nor by adding to an older stake and taking the older part out.
    w.stake(&eve, 100, None).unwrap();
    w.later(1);
    let loan = [
        w.stake_ix(&e, 800_000, None),
        w.back_ix(&e, n),
        w.unstake_ix(&e, 100, Some(n)),
    ];
    refused(w.send(&loan, &eve), "SameSlot");
    assert!(!w.passed(n));
}

#[test]
fn the_deadline() {
    let mut w = World::new(TOKEN);
    let (ann, bob) = (w.person(50_000), w.person(1_000));
    w.stake(&bob, 1_000, None).unwrap();
    let n = w.propose(&ann, 3).unwrap();
    let m = w.propose(&ann, 3).unwrap();
    let end = w.read::<Proposal>(w.proposal(n)).ends_at;
    w.set_clock(5_000, end - 1);
    w.back(&bob, n).unwrap();
    assert!(w.passed(n), "a second before, it counts");
    w.unback(&bob, n).unwrap();
    assert!(w.passed(n), "and stays counted");
    w.set_clock(6_000, end);
    refused(w.back(&bob, m), "NotOpen");
    refused(w.settle(&bob, m), "NotOpen");
}

#[test]
fn a_vote_that_ran_out_holds_nobody_back() {
    let mut w = World::new(TOKEN);
    let (ann, bob, cat) = (w.person(50_000), w.person(1_000), w.person(1_000));
    let n = w.propose(&ann, 3).unwrap();
    w.stake(&bob, 500, None).unwrap();
    w.stake(&cat, 500, None).unwrap();
    w.back(&bob, n).unwrap();
    w.later(400 * DAY);
    // Adding more, or everybody else going, cannot win it late.
    w.stake(&bob, 500, Some(n)).unwrap();
    w.later(1);
    w.unstake(&cat, 500, None).unwrap();
    refused(w.settle(&ann, n), "NotOpen");
    assert!(!w.passed(n));
    w.unstake(&bob, 1_000, Some(n)).unwrap();
    assert_eq!(w.tokens(w.vault()), 0);
}

#[test]
fn tokens_that_could_be_frozen_printed_or_taken_are_refused() {
    let open = |program, data| World::with(program, data).open_pool();
    for program in [TOKEN, TOKEN_2022] {
        refused(
            open(program, mint_bytes(SUPPLY, true, false, &[])),
            "CanBePrinted",
        );
        refused(
            open(program, mint_bytes(SUPPLY, false, true, &[])),
            "CanBeFrozen",
        );
        refused(open(program, mint_bytes(0, false, false, &[])), "NoSupply");
    }
    // The name and picture, which is all we allow.
    open(TOKEN_2022, mint_bytes(SUPPLY, false, false, &[(18, 64)])).unwrap();
    // Close authority, interest, permanent delegate, scaled amounts: no change
    // to a token account, so only our own check stands in the way.
    for (kind, len) in [(3u16, 32usize), (10, 52), (12, 32), (25, 56)] {
        refused(
            open(
                TOKEN_2022,
                mint_bytes(SUPPLY, false, false, &[(18, 64), (kind, len)]),
            ),
            "UnsupportedToken",
        );
    }
    // Transfer fee, non-transferable, hook, pausable: refused one way or another.
    for (kind, len) in [(1u16, 108usize), (9, 0), (14, 64), (26, 33)] {
        assert!(
            open(TOKEN_2022, mint_bytes(SUPPLY, false, false, &[(kind, len)])).is_err(),
            "extension {kind}"
        );
    }
    // One pool for each token.
    let mut w = World::new(TOKEN);
    refused(w.open_pool(), "already in use");
}

/// Thousands of random moves by several people, checked against plain sums
/// after every one, and then everybody leaves with exactly what they had.
#[test]
fn the_sums_always_agree_and_everybody_can_leave() {
    for seed in 1..=4u64 {
        let mut x = seed.wrapping_mul(0x9e37_79b9_7f4a_7c15);
        let mut rnd = move |n: u64| {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            x % n
        };
        let mut w = World::new(if seed % 2 == 0 { TOKEN } else { TOKEN_2022 });
        let people: Vec<Keypair> = (0..5).map(|_| w.person(100_000)).collect();
        let mut burned = [0u64; 5];
        let mut worked = 0;
        for _ in 0..500 {
            let i = rnd(5) as usize;
            let who = &people[i];
            let backing = w.read::<Stake>(w.stake_of(&who.pubkey())).backing;
            let count = w.read::<Pool>(w.pool()).proposals;
            let behind = (0..count).find(|n| Some(p(&w.proposal(*n))) == backing);
            let result = match rnd(12) {
                0..=2 => w.stake(who, 1 + rnd(30_000), behind),
                3..=5 => w.unstake(who, 1 + rnd(30_000), behind),
                6 | 7 if count > 0 => w.back(who, rnd(count)),
                8 if behind.is_some() => w.unback(who, behind.unwrap()),
                9 if count > 0 => w.settle(who, rnd(count)),
                10 if count < 6 => {
                    let was = w.supply();
                    let r = w.propose(who, [3, 7, 30][rnd(3) as usize]).map(|_| ());
                    burned[i] += was - w.supply();
                    r
                }
                _ => {
                    w.later(rnd(2 * DAY as u64) as i64);
                    Ok(())
                }
            };
            worked += usize::from(result.is_ok());
            if let Err(e) = result {
                assert!(
                    e.contains("Error Code") || e.contains("insufficient funds"),
                    "failed oddly: {e}"
                );
                assert!(!e.contains("Overflow"), "a sum went out of range: {e}");
            }

            let pool: Pool = w.read(w.pool());
            let stakes: Vec<Stake> = people
                .iter()
                .map(|k| w.read(w.stake_of(&k.pubkey())))
                .collect();
            assert_eq!(
                pool.total_staked,
                stakes.iter().map(|s| s.amount).sum::<u64>()
            );
            assert_eq!(pool.total_staked, w.tokens(w.vault()));
            let mut passes = 0;
            for n in 0..pool.proposals {
                let at = w.proposal(n);
                let behind: u64 = stakes
                    .iter()
                    .filter(|s| s.backing == Some(p(&at)))
                    .map(|s| s.amount)
                    .sum();
                let x: Proposal = w.read(at);
                assert_eq!(x.yes, behind);
                passes += u64::from(x.passed_at.is_some());
            }
            assert_eq!(passes, pool.passed);
        }
        assert!(
            worked > 150,
            "too few moves worked to mean anything: {worked}"
        );
        w.later(1);
        for (i, who) in people.iter().enumerate() {
            let s: Stake = w.read(w.stake_of(&who.pubkey()));
            let behind = (0..6).find(|n| Some(p(&w.proposal(*n))) == s.backing);
            if s.amount > 0 {
                w.unstake(who, s.amount, behind).unwrap();
            }
            w.close(who).unwrap();
            assert_eq!(w.tokens(w.wallet_token(&who.pubkey())) + burned[i], 100_000);
        }
    }
}
