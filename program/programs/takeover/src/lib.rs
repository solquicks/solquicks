//! Community takeover votes.
//!
//! People stake a creator's token here and put that stake behind a proposal to
//! hand the creator's site to somebody else. This program only holds the tokens
//! and counts. Handing over the site happens off-chain, by reading a proposal
//! that has passed.
//!
//! Design notes, because this program holds other people's tokens:
//!
//! * There is no admin, no pause and no fee. Nobody has a power here that
//!   somebody staking does not.
//! * Tokens leave the vault in one instruction, `unstake`, and only to an
//!   account of the wallet that staked them. Votes, proposals and results never
//!   stand in its way.
//! * A vote is the stake itself. Taking stake out takes the vote with it, and
//!   `proposal.yes` is always the sum of the stakes behind that proposal.
//! * Passing needs 69% of everything staked at that moment. There is no
//!   snapshot and no minimum turnout. That is the owner's decision, not an
//!   oversight.
//! * Stake cannot come back out in the slot it went in. Otherwise a loan taken
//!   and repaid inside one transaction could win a vote for nothing.
//! * Several proposals can be open at once, or a founder could block every
//!   takeover by keeping one of their own open.

use anchor_lang::prelude::*;
use anchor_spl::token_interface::{
    burn_checked, spl_token_2022, transfer_checked, BurnChecked, Mint, TokenAccount,
    TokenInterface, TransferChecked,
};
use spl_token_2022::extension::{BaseStateWithExtensions, ExtensionType, StateWithExtensions};

// A placeholder nobody holds the key to. Replaced by the real address when the
// owner decides to deploy.
declare_id!("TakeoverVote1111111111111111111111111111111");

#[cfg(not(feature = "no-entrypoint"))]
solana_security_txt::security_txt! {
    name: "Community takeover votes (takeover)",
    project_url: "https://solquicks.com",
    contacts: "link:https://github.com/solquicks/solquicks/security/advisories/new",
    policy: "https://github.com/solquicks/solquicks/blob/main/SECURITY.md",
    preferred_languages: "en",
    source_code: "https://github.com/solquicks/solquicks/tree/main/program"
}

/// Out of 100, of everything staked.
pub const PASS_PERCENT: u128 = 69;
/// Proposing burns one part in this many of the whole supply.
pub const BURN_DIVISOR: u64 = 100;
pub const SECONDS_PER_DAY: i64 = 86_400;

#[program]
pub mod takeover {
    use super::*;

    /// Open staking for a token. Anybody may, once for each token.
    pub fn open_pool(ctx: Context<OpenPool>) -> Result<()> {
        check_mint(&ctx.accounts.mint)?;
        let pool = &mut ctx.accounts.pool;
        pool.mint = ctx.accounts.mint.key();
        pool.total_staked = 0;
        pool.proposals = 0;
        pool.passed = 0;
        pool.bump = ctx.bumps.pool;
        pool.vault_bump = ctx.bumps.vault;
        Ok(())
    }

    /// An empty record to stake into.
    pub fn open_stake(ctx: Context<OpenStake>) -> Result<()> {
        let stake = &mut ctx.accounts.stake;
        stake.pool = ctx.accounts.pool.key();
        stake.owner = ctx.accounts.owner.key();
        stake.amount = 0;
        stake.backing = None;
        stake.last_staked_slot = 0;
        stake.bump = ctx.bumps.stake;
        Ok(())
    }

    /// Put tokens in. If this stake is already behind a proposal, the new
    /// tokens count for it too, so that proposal has to be passed in.
    pub fn stake(ctx: Context<MoveStake>, amount: u64) -> Result<()> {
        require!(amount > 0, TakeoverError::NothingToMove);
        let before = ctx.accounts.vault.amount;
        transfer_checked(
            CpiContext::new(
                ctx.accounts.token_program.key(),
                TransferChecked {
                    from: ctx.accounts.owner_token.to_account_info(),
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                    authority: ctx.accounts.owner.to_account_info(),
                },
            ),
            amount,
            ctx.accounts.mint.decimals,
        )?;
        // Count what arrived, not what was asked for.
        ctx.accounts.vault.reload()?;
        let arrived = sub(ctx.accounts.vault.amount, before)?;

        let clock = Clock::get()?;
        let stake = &mut ctx.accounts.stake;
        stake.amount = add(stake.amount, arrived)?;
        stake.last_staked_slot = clock.slot;
        let pool = &mut ctx.accounts.pool;
        pool.total_staked = add(pool.total_staked, arrived)?;

        if let Some(proposal) = backed(stake, &mut ctx.accounts.proposal)? {
            proposal.yes = add(proposal.yes, arrived)?;
            pass_if_won(proposal, pool, &clock)?;
        }
        emit!(StakeChanged {
            pool: pool.key(),
            owner: stake.owner,
            amount: stake.amount,
            total_staked: pool.total_staked,
        });
        Ok(())
    }

    /// Take tokens back out, at any time, whatever is being voted on. The vote
    /// they carried goes with them.
    pub fn unstake(ctx: Context<MoveStake>, amount: u64) -> Result<()> {
        require!(amount > 0, TakeoverError::NothingToMove);
        let slot = Clock::get()?.slot;
        let stake = &mut ctx.accounts.stake;
        require!(amount <= stake.amount, TakeoverError::NotThatMuch);
        require!(slot > stake.last_staked_slot, TakeoverError::SameSlot);

        stake.amount = sub(stake.amount, amount)?;
        let pool = &mut ctx.accounts.pool;
        pool.total_staked = sub(pool.total_staked, amount)?;
        if let Some(proposal) = backed(stake, &mut ctx.accounts.proposal)? {
            proposal.yes = sub(proposal.yes, amount)?;
        }
        emit!(StakeChanged {
            pool: pool.key(),
            owner: stake.owner,
            amount: stake.amount,
            total_staked: pool.total_staked,
        });

        let mint_key = pool.mint;
        let seeds: &[&[u8]] = &[b"pool", mint_key.as_ref(), &[pool.bump]];
        transfer_checked(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.key(),
                TransferChecked {
                    from: ctx.accounts.vault.to_account_info(),
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.owner_token.to_account_info(),
                    authority: ctx.accounts.pool.to_account_info(),
                },
                &[seeds],
            ),
            amount,
            ctx.accounts.mint.decimals,
        )
    }

    /// Close an empty stake record and get its rent back.
    pub fn close_stake(ctx: Context<CloseStake>) -> Result<()> {
        require!(ctx.accounts.stake.amount == 0, TakeoverError::StillStaked);
        Ok(())
    }

    /// Ask for the site. Burns 1% of the supply from the proposer's own tokens,
    /// which is not given back however the vote goes.
    pub fn propose(ctx: Context<Propose>, days: u8) -> Result<()> {
        require!(matches!(days, 3 | 7 | 30), TakeoverError::BadWindow);
        let cost = burn_cost(ctx.accounts.mint.supply)?;
        burn_checked(
            CpiContext::new(
                ctx.accounts.token_program.key(),
                BurnChecked {
                    mint: ctx.accounts.mint.to_account_info(),
                    from: ctx.accounts.proposer_token.to_account_info(),
                    authority: ctx.accounts.proposer.to_account_info(),
                },
            ),
            cost,
            ctx.accounts.mint.decimals,
        )?;

        let now = Clock::get()?.unix_timestamp;
        let length = i64::from(days)
            .checked_mul(SECONDS_PER_DAY)
            .ok_or(TakeoverError::Overflow)?;
        let pool = &mut ctx.accounts.pool;
        let proposal = &mut ctx.accounts.proposal;
        proposal.pool = pool.key();
        proposal.proposer = ctx.accounts.proposer.key();
        proposal.index = pool.proposals;
        proposal.yes = 0;
        proposal.burned = cost;
        proposal.opened_at = now;
        proposal.ends_at = now.checked_add(length).ok_or(TakeoverError::Overflow)?;
        proposal.passed_at = None;
        proposal.pass_number = 0;
        proposal.bump = ctx.bumps.proposal;
        pool.proposals = add(pool.proposals, 1)?;
        emit!(Proposed {
            pool: proposal.pool,
            proposal: proposal.key(),
            proposer: proposal.proposer,
            ends_at: proposal.ends_at,
            burned: cost,
        });
        Ok(())
    }

    /// Put a stake behind a proposal. It must not be behind another: take it
    /// off that one first, in the same transaction if wanted.
    pub fn back(ctx: Context<Vote>) -> Result<()> {
        let clock = Clock::get()?;
        let stake = &mut ctx.accounts.stake;
        let proposal = &mut ctx.accounts.proposal;
        require!(stake.backing.is_none(), TakeoverError::AlreadyBacking);
        require!(stake.amount > 0, TakeoverError::NothingStaked);
        require!(proposal.is_open(&clock), TakeoverError::NotOpen);
        stake.backing = Some(proposal.key());
        proposal.yes = add(proposal.yes, stake.amount)?;
        emit!(Voted {
            proposal: proposal.key(),
            owner: stake.owner,
            amount: stake.amount,
            yes: proposal.yes,
        });
        pass_if_won(proposal, &mut ctx.accounts.pool, &clock)
    }

    /// Take a stake off the proposal it is behind, open or not.
    pub fn unback(ctx: Context<Vote>) -> Result<()> {
        let stake = &mut ctx.accounts.stake;
        let proposal = &mut ctx.accounts.proposal;
        require!(
            stake.backing == Some(proposal.key()),
            TakeoverError::WrongProposal
        );
        stake.backing = None;
        proposal.yes = sub(proposal.yes, stake.amount)?;
        emit!(Voted {
            proposal: proposal.key(),
            owner: stake.owner,
            amount: 0,
            yes: proposal.yes,
        });
        Ok(())
    }

    /// Anybody may call this. Other people unstaking can push a proposal over
    /// the line without its own voters doing anything, and this is what notices.
    pub fn settle(ctx: Context<Settle>) -> Result<()> {
        let clock = Clock::get()?;
        let proposal = &mut ctx.accounts.proposal;
        require!(proposal.is_open(&clock), TakeoverError::NotOpen);
        pass_if_won(proposal, &mut ctx.accounts.pool, &clock)?;
        require!(proposal.passed_at.is_some(), TakeoverError::NotWon);
        Ok(())
    }
}

fn add(a: u64, b: u64) -> Result<u64> {
    a.checked_add(b).ok_or(error!(TakeoverError::Overflow))
}

fn sub(a: u64, b: u64) -> Result<u64> {
    a.checked_sub(b).ok_or(error!(TakeoverError::Overflow))
}

/// One percent of the supply, rounded up so that it is never nothing.
pub fn burn_cost(supply: u64) -> Result<u64> {
    require!(supply > 0, TakeoverError::NoSupply);
    Ok(supply.div_ceil(BURN_DIVISOR))
}

/// At least 69% of what is staked, and something staked.
pub fn has_won(yes: u64, total_staked: u64) -> bool {
    // u64 values times 100 always fit in a u128.
    let have = u128::from(yes).saturating_mul(100);
    let need = u128::from(total_staked).saturating_mul(PASS_PERCENT);
    yes > 0 && have >= need
}

fn pass_if_won(proposal: &mut Proposal, pool: &mut Account<Pool>, clock: &Clock) -> Result<()> {
    if !proposal.is_open(clock) || !has_won(proposal.yes, pool.total_staked) {
        return Ok(());
    }
    pool.passed = add(pool.passed, 1)?;
    proposal.passed_at = Some(clock.unix_timestamp);
    proposal.pass_number = pool.passed;
    emit!(Passed {
        pool: pool.key(),
        index: proposal.index,
        proposer: proposal.proposer,
        yes: proposal.yes,
        total_staked: pool.total_staked,
        pass_number: proposal.pass_number,
    });
    Ok(())
}

/// The proposal this stake is behind, if it is behind one. Leaving it out, or
/// passing a different one, is refused, so a count can never be missed.
fn backed<'a, 'info>(
    stake: &Stake,
    given: &'a mut Option<Account<'info, Proposal>>,
) -> Result<Option<&'a mut Account<'info, Proposal>>> {
    match (stake.backing, given.as_mut()) {
        (None, _) => Ok(None),
        (Some(key), Some(p)) if p.key() == key => Ok(Some(p)),
        _ => err!(TakeoverError::WrongProposal),
    }
}

/// Only tokens nobody can freeze, print, or pull back out of the vault.
/// Extensions are fixed when a mint is made, so this holds from then on; the
/// two allowed only say where the name and picture are.
fn check_mint(mint: &InterfaceAccount<Mint>) -> Result<()> {
    require!(mint.freeze_authority.is_none(), TakeoverError::CanBeFrozen);
    require!(mint.mint_authority.is_none(), TakeoverError::CanBePrinted);
    require!(mint.supply > 0, TakeoverError::NoSupply);
    let info = mint.to_account_info();
    let data = info.try_borrow_data()?;
    let state = StateWithExtensions::<spl_token_2022::state::Mint>::unpack(&data)?;
    for e in state.get_extension_types()? {
        require!(
            matches!(
                e,
                ExtensionType::MetadataPointer | ExtensionType::TokenMetadata
            ),
            TakeoverError::UnsupportedToken
        );
    }
    Ok(())
}

#[derive(Accounts)]
pub struct OpenPool<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(mint::token_program = token_program)]
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        init,
        payer = payer,
        space = Pool::SPACE,
        seeds = [b"pool", mint.key().as_ref()],
        bump
    )]
    pub pool: Account<'info, Pool>,
    /// At this program's own address, not an associated token account, so
    /// nobody can create it first and block the pool.
    #[account(
        init,
        payer = payer,
        seeds = [b"vault", mint.key().as_ref()],
        bump,
        token::mint = mint,
        token::authority = pool,
        token::token_program = token_program
    )]
    pub vault: InterfaceAccount<'info, TokenAccount>,
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct OpenStake<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(seeds = [b"pool", pool.mint.as_ref()], bump = pool.bump)]
    pub pool: Account<'info, Pool>,
    #[account(
        init,
        payer = owner,
        space = Stake::SPACE,
        seeds = [b"stake", pool.key().as_ref(), owner.key().as_ref()],
        bump
    )]
    pub stake: Account<'info, Stake>,
    pub system_program: Program<'info, System>,
}

/// Staking and unstaking use the same accounts.
#[derive(Accounts)]
pub struct MoveStake<'info> {
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [b"pool", mint.key().as_ref()],
        bump = pool.bump,
        has_one = mint @ TakeoverError::WrongToken
    )]
    pub pool: Account<'info, Pool>,
    #[account(
        mut,
        seeds = [b"stake", pool.key().as_ref(), owner.key().as_ref()],
        bump = stake.bump,
        has_one = owner @ TakeoverError::NotOwner,
        has_one = pool @ TakeoverError::WrongToken
    )]
    pub stake: Account<'info, Stake>,
    #[account(mint::token_program = token_program)]
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        mut,
        seeds = [b"vault", mint.key().as_ref()],
        bump = pool.vault_bump,
        token::mint = mint,
        token::authority = pool,
        token::token_program = token_program
    )]
    pub vault: InterfaceAccount<'info, TokenAccount>,
    /// Both ways, this is an account of the wallet that owns the stake.
    #[account(
        mut,
        token::mint = mint,
        token::authority = owner,
        token::token_program = token_program
    )]
    pub owner_token: InterfaceAccount<'info, TokenAccount>,
    /// Needed only when the stake is behind a proposal.
    #[account(
        mut,
        seeds = [b"proposal", pool.key().as_ref(), &proposal.index.to_le_bytes()],
        bump = proposal.bump,
        has_one = pool @ TakeoverError::WrongProposal
    )]
    pub proposal: Option<Account<'info, Proposal>>,
    pub token_program: Interface<'info, TokenInterface>,
}

#[derive(Accounts)]
pub struct CloseStake<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        mut,
        close = owner,
        seeds = [b"stake", stake.pool.as_ref(), owner.key().as_ref()],
        bump = stake.bump,
        has_one = owner @ TakeoverError::NotOwner
    )]
    pub stake: Account<'info, Stake>,
}

#[derive(Accounts)]
pub struct Propose<'info> {
    #[account(mut)]
    pub proposer: Signer<'info>,
    #[account(
        mut,
        seeds = [b"pool", mint.key().as_ref()],
        bump = pool.bump,
        has_one = mint @ TakeoverError::WrongToken
    )]
    pub pool: Account<'info, Pool>,
    #[account(mut, mint::token_program = token_program)]
    pub mint: InterfaceAccount<'info, Mint>,
    #[account(
        mut,
        token::mint = mint,
        token::authority = proposer,
        token::token_program = token_program
    )]
    pub proposer_token: InterfaceAccount<'info, TokenAccount>,
    #[account(
        init,
        payer = proposer,
        space = Proposal::SPACE,
        seeds = [b"proposal", pool.key().as_ref(), &pool.proposals.to_le_bytes()],
        bump
    )]
    pub proposal: Account<'info, Proposal>,
    pub token_program: Interface<'info, TokenInterface>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Vote<'info> {
    pub owner: Signer<'info>,
    #[account(mut, seeds = [b"pool", pool.mint.as_ref()], bump = pool.bump)]
    pub pool: Account<'info, Pool>,
    #[account(
        mut,
        seeds = [b"stake", pool.key().as_ref(), owner.key().as_ref()],
        bump = stake.bump,
        has_one = owner @ TakeoverError::NotOwner,
        has_one = pool @ TakeoverError::WrongToken
    )]
    pub stake: Account<'info, Stake>,
    #[account(
        mut,
        seeds = [b"proposal", pool.key().as_ref(), &proposal.index.to_le_bytes()],
        bump = proposal.bump,
        has_one = pool @ TakeoverError::WrongProposal
    )]
    pub proposal: Account<'info, Proposal>,
}

#[derive(Accounts)]
pub struct Settle<'info> {
    #[account(mut, seeds = [b"pool", pool.mint.as_ref()], bump = pool.bump)]
    pub pool: Account<'info, Pool>,
    #[account(
        mut,
        seeds = [b"proposal", pool.key().as_ref(), &proposal.index.to_le_bytes()],
        bump = proposal.bump,
        has_one = pool @ TakeoverError::WrongProposal
    )]
    pub proposal: Account<'info, Proposal>,
}

/// One for each token.
#[account]
#[derive(InitSpace)]
pub struct Pool {
    pub mint: Pubkey,
    /// The sum of every stake's amount.
    pub total_staked: u64,
    pub proposals: u64,
    pub passed: u64,
    pub bump: u8,
    pub vault_bump: u8,
}

impl Pool {
    pub const SPACE: usize = Self::DISCRIMINATOR.len() + Self::INIT_SPACE;
}

/// One for each wallet in each pool.
#[account]
#[derive(InitSpace)]
pub struct Stake {
    pub pool: Pubkey,
    pub owner: Pubkey,
    pub amount: u64,
    pub backing: Option<Pubkey>,
    pub last_staked_slot: u64,
    pub bump: u8,
}

impl Stake {
    pub const SPACE: usize = Self::DISCRIMINATOR.len() + Self::INIT_SPACE;
}

/// Never closed: a stake may still be behind it, and it is the record that a
/// site changed hands.
#[account]
#[derive(InitSpace)]
pub struct Proposal {
    pub pool: Pubkey,
    pub proposer: Pubkey,
    pub index: u64,
    pub yes: u64,
    pub burned: u64,
    pub opened_at: i64,
    pub ends_at: i64,
    pub passed_at: Option<i64>,
    /// 1 for the first to pass in this pool, then 2. The order they apply in.
    pub pass_number: u64,
    pub bump: u8,
}

impl Proposal {
    pub const SPACE: usize = Self::DISCRIMINATOR.len() + Self::INIT_SPACE;

    fn is_open(&self, clock: &Clock) -> bool {
        self.passed_at.is_none() && clock.unix_timestamp < self.ends_at
    }
}

#[event]
pub struct StakeChanged {
    pub pool: Pubkey,
    pub owner: Pubkey,
    pub amount: u64,
    pub total_staked: u64,
}

#[event]
pub struct Proposed {
    pub pool: Pubkey,
    pub proposal: Pubkey,
    pub proposer: Pubkey,
    pub ends_at: i64,
    pub burned: u64,
}

#[event]
pub struct Voted {
    pub proposal: Pubkey,
    pub owner: Pubkey,
    pub amount: u64,
    pub yes: u64,
}

#[event]
pub struct Passed {
    pub pool: Pubkey,
    pub index: u64,
    pub proposer: Pubkey,
    pub yes: u64,
    pub total_staked: u64,
    pub pass_number: u64,
}

#[error_code]
pub enum TakeoverError {
    #[msg("Enter an amount")]
    NothingToMove,
    #[msg("That is more than is staked")]
    NotThatMuch,
    #[msg("Just staked. Try again in a moment")]
    SameSlot,
    #[msg("Unstake everything first")]
    StillStaked,
    #[msg("Stake some tokens first")]
    NothingStaked,
    #[msg("A vote runs for 3, 7 or 30 days")]
    BadWindow,
    #[msg("This vote is over")]
    NotOpen,
    #[msg("This vote has not reached 69%")]
    NotWon,
    #[msg("Your stake is already behind a proposal")]
    AlreadyBacking,
    #[msg("That is not the proposal this stake is behind")]
    WrongProposal,
    #[msg("Only the wallet that staked can do that")]
    NotOwner,
    #[msg("Wrong token for this pool")]
    WrongToken,
    #[msg("This token can still be frozen by somebody")]
    CanBeFrozen,
    #[msg("More of this token can still be made")]
    CanBePrinted,
    #[msg("This kind of token is not supported")]
    UnsupportedToken,
    #[msg("This token has no supply")]
    NoSupply,
    #[msg("Number out of range")]
    Overflow,
}

#[cfg(test)]
#[allow(clippy::unwrap_used)]
mod sums {
    use super::{burn_cost, has_won};

    #[test]
    fn sixty_nine_percent_exactly() {
        assert!(has_won(69, 100));
        assert!(!has_won(68, 100));
        assert!(!has_won(689_999_999, 1_000_000_000));
        assert!(has_won(690_000_000, 1_000_000_000));
        assert!(!has_won(0, 0), "nobody staking is not a win");
        assert!(has_won(1, 1));
        assert!(!has_won(2, 3));
    }

    #[test]
    fn the_largest_numbers_still_count_right() {
        assert!(has_won(u64::MAX, u64::MAX));
        assert!(!has_won(u64::MAX / 100 * 69 - 100, u64::MAX));
    }

    #[test]
    fn one_percent_rounded_up() {
        assert_eq!(burn_cost(1_000).unwrap(), 10);
        assert_eq!(burn_cost(1_001).unwrap(), 11);
        assert_eq!(burn_cost(1).unwrap(), 1);
        assert_eq!(burn_cost(u64::MAX).unwrap(), u64::MAX / 100 + 1);
        assert!(burn_cost(0).is_err());
    }
}
