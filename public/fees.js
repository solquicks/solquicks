  const RPC = 'https://solquicks-rpc-proxy.solquicks-45c.workers.dev';
  const API = 'https://solquicks-points.solquicks-45c.workers.dev';
  const REFERRAL_PROGRAM = 'REFER4ZgmyYx9c6He5XfaTMiGfdLwRnkV4RPp9t9iF3';
  const REFERRAL_PROJECT = '45ruCyfdRkWpRNGEqWzjCiXRHkZs8WXCLQ67Pnpye7Hp';
  const REFERRAL_ACCOUNT = '5Vrx9Gi4E1dqe4hJine1Whds8LLqayJEN2ZSqFYko9uU';
  const TOKEN = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
  const TOKEN22 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
  // initializeReferralTokenAccount, read off the transaction that created the
  // USDC account through Jupiter's own dashboard
  const INIT_IX = [125, 18, 70, 95, 86, 179, 221, 190];
  /// What one fee account costs, and never gets back. Read from the chain at
  /// each check rather than hardcoded: the figure here was 0.00204, the rent
  /// this code assumed, and the real minimum is 0.00149 — a third less.
  /// Quoting a cost 37% too high is not a safe error when that number decides
  /// how many accounts a budget buys.
  const TOKEN_BYTES = 165;
  const TOKEN22_BYTES = 178;          // a Token-2022 account carries ImmutableOwner
  let rent = { base: 0.00149, t22: 0.00156 };
  function rentOf(row) { return row && row.program === TOKEN22 ? rent.t22 : rent.base; }
  function rentFor(list) { return list.reduce(function (sum, r) { return sum + rentOf(r); }, 0); }
  async function readRent(c) {
    try {
      const [a, b] = await Promise.all([
        c.getMinimumBalanceForRentExemption(TOKEN_BYTES),
        c.getMinimumBalanceForRentExemption(TOKEN22_BYTES)
      ]);
      rent = { base: a / 1e9, t22: b / 1e9 };
    } catch (e) { /* the built-in figures are close enough to show a total */ }
  }
  const PER_TX = 4;             // accounts created per transaction
  const PER_BATCH = 6;          // transactions signed against one blockhash

  const w3 = () => window.solanaWeb3;
  let provider = null, walletKey = null, rows = [];

  const logEl = document.getElementById('log');
  function log(msg, cls) {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.textContent = msg;
    logEl.appendChild(d);
    logEl.scrollTop = logEl.scrollHeight;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function conn() {
    return new (w3().Connection)(RPC, {
      commitment: 'confirmed',
      fetchMiddleware: function (url, options, next) {
        if (options && options.headers) { delete options.headers['solana-client']; delete options.headers['Solana-Client']; }
        next(url, options);
      }
    });
  }

  /// Where a mint's fee is collected: a program address of the referral account,
  /// exactly as Jupiter's dashboard derives it.
  function feeAccountFor(mint) {
    const { PublicKey } = w3();
    return PublicKey.findProgramAddressSync(
      [new TextEncoder().encode('referral_ata'), new PublicKey(REFERRAL_ACCOUNT).toBytes(), new PublicKey(mint).toBytes()],
      new PublicKey(REFERRAL_PROGRAM))[0];
  }

  function wallets() {
    const found = [];
    const register = function () {
      for (let i = 0; i < arguments.length; i++) {
        const w = arguments[i];
        if (w && w.features && w.features['standard:connect'] &&
            (w.chains || []).some((c) => String(c).indexOf('solana') === 0)) found.push({ kind: 'standard', name: w.name, w: w });
      }
    };
    try {
      window.addEventListener('wallet-standard:register-wallet', (e) => { try { e.detail({ register: register }); } catch (x) {} });
      window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: { register: register } }));
    } catch (e) {}
    const seen = {}; found.forEach((f) => { seen[f.name] = true; });
    [{ name: 'Solflare', p: window.solflare }, { name: 'Backpack', p: window.backpack },
     { name: 'Glow', p: window.glow }, { name: 'Jupiter', p: window.jupiter }]
      .forEach((e) => { if (e.p && typeof e.p.connect === 'function' && !seen[e.name]) found.push({ kind: 'injected', name: e.name, w: e.p }); });

    /// window.solana last, and matched on the object rather than the name.
    /// Most wallets set it as well as registering properly, so a name-based
    /// check listed the same wallet twice — the second time as "Solana
    /// Wallet", which is not a wallet anybody has installed.
    const generic = window.solana;
    if (generic && typeof generic.connect === 'function' && !found.some((f) => f.w === generic)) {
      const named = generic.name || (generic.isJupiter && 'Jupiter') ||
        (generic.isBackpack && 'Backpack') || (generic.isGlow && 'Glow') ||
        (generic.isSolflare && 'Solflare') || null;
      if (named) found.push({ kind: 'injected', name: named, w: generic });
    }
    return found;
  }

  /// Which wallet to use. Taking the first one registered meant whichever
  /// extension shouted loudest got the connection, which on a machine with
  /// several is not the one you meant. Asked once, then remembered.
  function chooseWallet(list) {
    const box = document.getElementById('wallet-choice');
    box.textContent = '';
    const label = document.createElement('span');
    label.className = 'dim';
    label.textContent = 'Which wallet? ';
    box.appendChild(label);
    // The name comes from the extension itself, so it is set as text and
    // never built into markup.
    list.forEach(function (w) {
      const b = document.createElement('button');
      b.className = 'ghost';
      b.textContent = w.name;
      b.onclick = function () {
        try { localStorage.setItem('feeWallet', w.name); } catch (e) {}
        document.getElementById('connect').click();
      };
      box.appendChild(b);
    });
    box.hidden = false;
  }

  /// Once connected, leave a way back: a machine with several wallets will
  /// have connected the wrong one at least once.
  function showWalletSwitch(name) {
    const box = document.getElementById('wallet-choice');
    box.textContent = '';
    const label = document.createElement('span');
    label.className = 'dim';
    label.textContent = 'Using ' + name + ' ';
    const b = document.createElement('button');
    b.className = 'ghost';
    b.textContent = 'Use another wallet';
    b.onclick = function () {
      try { localStorage.removeItem('feeWallet'); } catch (e) {}
      walletKey = null;
      provider = null;
      document.getElementById('check').disabled = true;
      document.getElementById('create').disabled = true;
      chooseWallet(wallets());
    };
    box.appendChild(label);
    box.appendChild(b);
    box.hidden = false;
  }

  document.getElementById('connect').onclick = async function () {
    const list = wallets();
    if (!list.length) { log('No Solana wallet found in this browser.', 'bad'); return; }
    let remembered = null;
    try { remembered = localStorage.getItem('feeWallet'); } catch (e) {}
    const chosen = remembered && list.filter(function (w) { return w.name === remembered; })[0];
    if (!chosen && list.length > 1) { chooseWallet(list); return; }
    const t = chosen || list[0];
    try {
      if (t.kind === 'standard') {
        const res = await t.w.features['standard:connect'].connect();
        walletKey = ((res && res.accounts && res.accounts[0]) || t.w.accounts[0]).address;
      } else {
        const res = await t.w.connect();
        walletKey = ((res && res.publicKey) ? res.publicKey : t.w.publicKey).toString();
      }
      provider = t;
      const sol = (await conn().getBalance(new (w3().PublicKey)(walletKey))) / 1e9;
      log('Connected ' + walletKey.slice(0, 6) + '…' + walletKey.slice(-4) + ' — ' + sol.toFixed(4) +
        ' SOL · ' + t.name, 'ok');
      showWalletSwitch(t.name);
      document.getElementById('check').disabled = false;
      document.getElementById('check').click();
    } catch (e) { log('Connection cancelled.', 'dim'); }
  };

  /// Backed Finance's tokenised equities. The list is a file in this repo
  /// rather than a live search, because Jupiter's search returns twenty at a
  /// time and the name "TSLAx" is worn by a great many pump.fun impostors.
  /// Everything in the file is verified, minted to an Xs… vanity address and
  /// named "… xStock", which no impostor in the sweep managed.
  ///
  /// Most of them barely trade: 22 of the 101 do over $100k a day and the rest
  /// fall away to nothing, so the busy ones are offered separately. Rent is
  /// spent for good, and an account on a token nobody swaps earns nothing.
  const knownSymbols = {};      // mint → ticker, for mints added by a button

  async function addXStocks(onlyBusy) {
    const note = document.getElementById('xs-note');
    try {
      const data = await (await fetch('xstocks.json')).json();
      for (const t of data.tokens) knownSymbols[t.mint] = t.symbol;
      const want = data.tokens.filter((t) => !onlyBusy || t.busy);
      const box = document.getElementById('extra');
      const already = box.value.split(/\s+/).filter(Boolean);
      const seen = {};
      already.forEach((m) => { seen[m] = true; });
      const added = want.filter((t) => !seen[t.mint]);
      box.value = already.concat(added.map((t) => t.mint)).join('\n');
      note.textContent = added.length + ' added (' + want.map((t) => t.symbol).slice(0, 6).join(', ') +
        (want.length > 6 ? ' and ' + (want.length - 6) + ' more' : '') + ') · list from ' + data.generated;
      if (!document.getElementById('check').disabled) document.getElementById('check').click();
    } catch (e) {
      note.textContent = 'could not load the xStocks list';
    }
  }
  /// Fills a rent budget with the busiest tokens that can actually be created,
  /// simulating each as it goes. A token the referral program refuses costs a
  /// simulation and nothing else — it never takes a slot in the budget, which
  /// is the whole reason this is not simply "tick the top forty".
  document.getElementById('fill').onclick = async function () {
    const btn = document.getElementById('fill');
    const note = document.getElementById('fill-note');
    if (!walletKey) { log('Connect a wallet first.', 'bad'); return; }
    if (!rows.length) { log('Press "Check what is missing" first.', 'dim'); return; }

    const budget = Number(document.getElementById('budget').value) || 0;
    if (budget < rent.base) { note.textContent = 'that budget does not cover one account'; return; }

    btn.disabled = true;
    note.textContent = 'simulating…';
    const c = conn();
    const { blockhash } = await c.getLatestBlockhash('confirmed');
    const pool = rows.filter((r) => !r.exists && !r.why && !r.pick)
      .sort((a, b) => rankValue(b) - rankValue(a));
    let spent = rentFor(rows.filter((r) => r.pick));
    let picked = rows.filter((r) => r.pick).length;
    let refused = 0;
    for (const r of pool) {
      if (spent + rentOf(r) > budget) continue;   // a cheaper one further down may still fit
      const why = await whyNot(c, r, blockhash);
      if (why) { r.why = why; refused++; continue; }
      r.pick = true;
      picked++;
      spent += rentOf(r);
      note.textContent = picked + ' ticked…';
      paint();
    }
    paint();
    log(picked + ' ticked — about ' + spent.toFixed(4) + ' SOL of rent' +
      (refused ? ', ' + refused + ' skipped because the referral program refuses them' : ''), 'gold');
    note.textContent = '';
    btn.disabled = false;
    document.getElementById('create').disabled = !picked;
    document.getElementById('none').disabled = !picked;
  };

  document.getElementById('xs-busy').onclick = function () { addXStocks(true); };
  document.getElementById('xs-all').onclick = function () { addXStocks(false); };

  document.getElementById('check').onclick = async function () {
    const btn = document.getElementById('check');
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = 'Reading…';
    // A change of ranking re-runs this, and this button is disabled while it
    // does. Leaving the menu live meant a second change during the first read
    // clicked a disabled button and did nothing at all — the ranking said one
    // thing and the table went on showing another, with nothing to say why.
    document.getElementById('rank').disabled = true;
    try {
      const c = conn();
      await readRent(c);
      // Two sources, in the order the rent should be spent: what this site's
      // own swappers trade, then Solana's busiest. A fee account only earns
      // back its rent if someone here actually swaps that token.
      const [topRes, mineRes] = await Promise.all([
        fetch(API + '/api/swap/top?rank=' + encodeURIComponent(currentRank())),
        fetch(API + '/api/swap/traded').catch(() => null)
      ]);
      const topBody = await topRes.json();
      const top = topBody.tokens || [];
      fillRankMenu(topBody.ranks, topBody.rank);
      const mine = mineRes && mineRes.ok ? ((await mineRes.json()).tokens || []) : [];
      const tradedHere = {};
      for (const t of mine) tradedHere[t.mint] = t.swaps;

      const extra = document.getElementById('extra').value.split(/\s+/).map((x) => x.trim()).filter(Boolean);
      const seen = {};
      const list = [];
      const asked = {};
      for (const m of extra) asked[m] = true;
      const sources = mine.map((t) => ({ mint: t.mint, symbol: t.symbol }))
        .concat(top)
        .concat(extra.map((m) => ({ mint: m, symbol: null, name: 'pasted', volume24h: null })));
      for (const t of sources) {
        if (seen[t.mint]) continue;
        seen[t.mint] = true;
        try { new (w3().PublicKey)(t.mint); } catch (e) { log('not a mint address: ' + t.mint, 'bad'); continue; }
        list.push(t);
      }

      // each mint's own token program, and whether its fee account exists yet
      const mintInfos = [];
      for (let i = 0; i < list.length; i += 100) {
        mintInfos.push(...await c.getMultipleAccountsInfo(list.slice(i, i + 100).map((t) => new (w3().PublicKey)(t.mint))));
      }
      const feeAddrs = list.map((t) => feeAccountFor(t.mint));
      const feeInfos = [];
      for (let i = 0; i < feeAddrs.length; i += 100) {
        feeInfos.push(...await c.getMultipleAccountsInfo(feeAddrs.slice(i, i + 100)));
      }

      rows = list.map((t, i) => ({
        mint: t.mint,
        symbol: t.symbol || knownSymbols[t.mint] || t.mint.slice(0, 4) + '…',
        volume24h: t.volume24h, mcap: t.mcap, liquidity: t.liquidity,
        holders: t.holders, organicScore: t.organicScore, createdAt: t.createdAt,
        here: tradedHere[t.mint] || 0,
        program: mintInfos[i] ? mintInfos[i].owner.toBase58() : null,
        fee: feeAddrs[i].toBase58(),
        exists: !!feeInfos[i],
        asked: !!asked[t.mint],
        // Ticked by default only where the rent has a reason: a token swapped
        // here, or one you asked for by name. Solana's busiest are shown so
        // you can tick them, but they are somebody else's traffic and ticking
        // them for you would quietly spend about 0.09 SOL that never comes
        // back.
        pick: !feeInfos[i] && (!!tradedHere[t.mint] || !!asked[t.mint])
      })).filter((r) => {
        if (r.program === TOKEN || r.program === TOKEN22) return true;
        log(r.symbol + ' is not a token mint — skipped', 'dim');
        return false;
      });

      rows.sort((a, b) => (b.here - a.here) || rankValue(b) - rankValue(a));
      paint();

      // Ask the chain whether each one can actually be created, before a
      // wallet is asked for anything. One token the referral program cannot
      // handle used to fail the whole batch at the last moment; now it is
      // found here, named, and left out.
      const trying = rows.filter((r) => r.pick);
      if (trying.length) {
        log('Simulating ' + trying.length + ' — cheaper to find a refusal now…', 'dim');
        const { blockhash } = await c.getLatestBlockhash('confirmed');
        const refusals = {};
        for (const r of trying) {
          const why = await whyNot(c, r, blockhash);
          r.why = why;
          if (why) {
            r.pick = false;
            (refusals[why] = refusals[why] || []).push(r.symbol);
          }
        }
        // Twenty-two identical red lines read as twenty-two problems. One
        // reason, however many tokens share it.
        for (const why of Object.keys(refusals)) {
          const who = refusals[why];
          log(who.length + (who.length === 1 ? ' token' : ' tokens') + ' cannot be created — ' + why, 'bad');
          log('  ' + who.join(', '), 'dim');
        }
        paint();
      }
      const here = rows.filter((r) => r.here && !r.exists);
      if (here.length) {
        log(here.length + ' token' + (here.length === 1 ? '' : 's') + ' swapped here already have no fee account: ' +
          here.map((r) => r.symbol).join(', ') + ' — those are the ones that pay their rent back', 'gold');
      }
      const already = rows.filter((r) => r.exists).length;
      const refused = rows.filter((r) => r.why).length;
      const missing = rows.length - already - refused;
      const ticked = rows.filter((r) => r.pick).length;
      log(rows.length + ' tokens checked · ' + already + ' already collect fees · ' +
        missing + ' can be created, of which ' + ticked + ' ticked' +
        (refused ? ' · ' + refused + ' refused by the referral program' : ''), 'gold');
      if (missing > ticked) {
        log('The rest are Solana\'s busiest rather than yours, so they are left unticked — ' +
          'tick any you want.', 'dim');
      }
      document.getElementById('create').disabled = !ticked;
      document.getElementById('none').disabled = !ticked;
      btn.textContent = 'Check again';
      btn.disabled = false;
      document.getElementById('rank').disabled = false;
    } catch (e) {
      log('Check failed: ' + (e.message || e), 'bad');
      btn.textContent = 'Check what is missing';
      btn.disabled = false;
      document.getElementById('rank').disabled = false;
    }
  };

  /// Empty when the account can be created, otherwise why not. Simulation is
  /// free and signs nothing, so there is no reason to find this out later.
  async function whyNot(c, row, blockhash) {
    try {
      const { PublicKey, Transaction } = w3();
      const tx = new Transaction().add(initIx(row.mint, row.program));
      tx.feePayer = new PublicKey(walletKey);
      tx.recentBlockhash = blockhash;
      const sim = await c.simulateTransaction(tx);
      if (!sim.value.err) return '';
      const err = JSON.stringify(sim.value.err);
      // Jupiter's referral program predates the newest Token-2022 extensions,
      // so a mint using one (xStocks carry ScaledUiAmount and Pausable) fails
      // to deserialise before anything else happens. Nothing on this side can
      // fix it; the program has to be upgraded.
      if (/InvalidAccountData/.test(err)) {
        return 'Jupiter\'s referral program cannot read this mint — it uses newer Token-2022 extensions';
      }
      if (/already in use/i.test(err)) return 'the account already exists';
      return err;
    } catch (e) {
      return '';   // an RPC hiccup is not evidence against the token
    }
  }

  /// Which ranking the person asked for, what it is worth for a given token,
  /// and how to write it down. The worker decides what rankings exist and
  /// sends the menu with the list, so adding one there is enough.
  let rankUnits = { volume: 'usd' };
  let rankLabels = { volume: '24h volume' };

  function currentRank() {
    const el = document.getElementById('rank');
    return (el && el.value) || 'volume';
  }

  function fillRankMenu(ranks, active) {
    if (!ranks || !ranks.length) return;
    const el = document.getElementById('rank');
    if (el.dataset.filled === '1') return;     // do not stamp on the choice
    el.textContent = '';
    rankUnits = {};
    rankLabels = {};
    for (const r of ranks) {
      rankUnits[r.id] = r.unit;
      rankLabels[r.id] = r.label;
      const o = document.createElement('option');
      o.value = r.id;
      o.textContent = r.label;
      el.appendChild(o);
    }
    el.value = active || 'volume';
    el.dataset.filled = '1';
    el.onchange = function () {
      if (!walletKey) return;
      log('Ranking by ' + (rankLabels[currentRank()] || currentRank()) + '…', 'dim');
      document.getElementById('check').click();
    };
  }

  function rankValue(row) {
    const rank = currentRank();
    if (rank === 'mcap') return row.mcap || 0;
    if (rank === 'liquidity') return row.liquidity || 0;
    if (rank === 'organic') return row.organicScore || 0;
    if (rank === 'holders') return row.holders || 0;
    if (rank === 'newest') return row.createdAt || 0;
    return row.volume24h || 0;
  }

  function rankShown(row) {
    const v = rankValue(row);
    if (!v) return '—';
    const unit = rankUnits[currentRank()];
    if (unit === 'usd') return '$' + Math.round(v).toLocaleString();
    if (unit === 'count') return Math.round(v).toLocaleString();
    if (unit === 'date') {
      const days = Math.floor((Date.now() - v) / 86400000);
      return days < 1 ? 'today' : days === 1 ? 'yesterday' : days + ' days old';
    }
    return String(v);
  }

  function paint() {
    const pickedRows = rows.filter((r) => r.pick);
    const picked = pickedRows.length;
    const cost = rentFor(pickedRows).toFixed(4);
    document.getElementById('table-wrap').innerHTML =
      '<table><thead><tr><th></th><th>Token</th><th>Program</th><th>Fee account</th><th class="vol">Swapped here</th><th class="vol">' +
      esc(rankLabels[currentRank()] || '24h volume') + '</th></tr></thead><tbody>' +
      rows.map((r, i) =>
        '<tr><td>' + (r.exists ? '<span class="tick">✓</span>'
          : r.why ? '<span class="cross">—</span>'
          : '<input class="pick" type="checkbox" data-i="' + i + '" ' + (r.pick ? 'checked' : '') + '>') + '</td>' +
        '<td class="sym">' + esc(r.symbol) + '</td>' +
        '<td>' + (r.program === TOKEN22 ? 'Token-2022' : 'SPL') + '</td>' +
        '<td>' + (r.exists ? '<span class="tick">collecting</span>'
          : r.why ? '<span class="cross" title="' + esc(r.why) + '">cannot be created</span>'
          : '<span class="cross">' + esc(r.fee.slice(0, 8)) + '…</span>') + '</td>' +
        '<td class="vol">' + (r.here ? '<b class="gold">' + r.here + '×</b>' : '—') + '</td>' +
        '<td class="vol">' + esc(rankShown(r)) + '</td></tr>').join('') +
      '</tbody></table>' +
      '<p class="sub" style="margin:10px 0 0">' + picked + ' ticked · about <b>' + cost + ' SOL</b> of rent</p>';
  }

  function togglePick(el) {
    rows[Number(el.dataset.i)].pick = el.checked;
    paint();
  }

  document.getElementById('none').onclick = function () {
    rows.forEach((r) => { r.pick = false; });
    paint();
  };

  function initIx(mint, program) {
    const { PublicKey, TransactionInstruction, SystemProgram } = w3();
    return new TransactionInstruction({
      programId: new PublicKey(REFERRAL_PROGRAM),
      keys: [
        { pubkey: new PublicKey(walletKey), isSigner: true, isWritable: true },      // pays the rent
        { pubkey: new PublicKey(REFERRAL_PROJECT), isSigner: false, isWritable: false },
        { pubkey: new PublicKey(REFERRAL_ACCOUNT), isSigner: false, isWritable: false },
        { pubkey: feeAccountFor(mint), isSigner: false, isWritable: true },
        { pubkey: new PublicKey(mint), isSigner: false, isWritable: false },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        { pubkey: new PublicKey(program), isSigner: false, isWritable: false }
      ],
      data: new Uint8Array(INIT_IX)
    });
  }

  async function signMany(txs) {
    if (provider.kind === 'standard') {
      const all = provider.w.features['solana:signAllTransactions'];
      if (all) {
        const out = await all.signAllTransactions({
          transactions: txs.map((t) => ({
            account: provider.w.accounts[0], chain: 'solana:mainnet',
            transaction: t.serialize({ requireAllSignatures: false, verifySignatures: false })
          }))
        });
        return out.map((o) => o.signedTransaction);
      }
      const one = provider.w.features['solana:signTransaction'];
      const signed = [];
      for (const t of txs) {
        const out = await one.signTransaction({
          account: provider.w.accounts[0], chain: 'solana:mainnet',
          transaction: t.serialize({ requireAllSignatures: false, verifySignatures: false })
        });
        signed.push(out[0].signedTransaction);
      }
      return signed;
    }
    if (provider.w.signAllTransactions) return (await provider.w.signAllTransactions(txs)).map((t) => t.serialize());
    const signed = [];
    for (const t of txs) signed.push((await provider.w.signTransaction(t)).serialize());
    return signed;
  }

  /// The RPC plan accepts one sendTransaction a second; a refusal is waited out.
  async function sendPaced(c, raw) {
    let wait = 1200;
    for (let attempt = 0; attempt < 7; attempt++) {
      try { return await c.sendRawTransaction(raw, { skipPreflight: true, maxRetries: 5 }); }
      catch (e) {
        const m = String((e && e.message) || e);
        if (!/429|rate|too many|limit|fetch|timed? ?out|503|502/i.test(m)) throw e;
        await sleep(wait);
        wait = Math.min(wait * 2, 8000);
      }
    }
    throw new Error('the RPC kept refusing the transaction');
  }

  async function confirmAll(c, sigs) {
    const pending = new Map(sigs.map((s) => [s, true]));
    const result = {};
    for (let round = 0; round < 40 && pending.size; round++) {
      await sleep(2000);
      let st;
      try { st = await c.getSignatureStatuses([...pending.keys()]); } catch (e) { continue; }
      [...pending.keys()].forEach((sig, i) => {
        const v = st && st.value && st.value[i];
        if (!v) return;
        if (v.err) { result[sig] = 'failed on chain: ' + JSON.stringify(v.err); pending.delete(sig); }
        else if (v.confirmationStatus === 'confirmed' || v.confirmationStatus === 'finalized') { result[sig] = 'ok'; pending.delete(sig); }
      });
    }
    for (const sig of pending.keys()) result[sig] = 'not confirmed';
    return result;
  }

  document.getElementById('create').onclick = async function () {
    const btn = document.getElementById('create');
    const todo = rows.filter((r) => r.pick && !r.exists);
    if (!todo.length) { log('Nothing ticked.', 'dim'); return; }
    btn.disabled = true; btn.textContent = 'Working…';
    const c = conn();
    try {
      const { PublicKey, Transaction } = w3();
      const packs = [];
      for (let i = 0; i < todo.length; i += PER_TX) {
        const group = todo.slice(i, i + PER_TX);
        const tx = new Transaction();
        group.forEach((r) => tx.add(initIx(r.mint, r.program)));
        tx.feePayer = new PublicKey(walletKey);
        packs.push({ tx: tx, group: group });
      }
      log(todo.length + ' accounts in ' + packs.length + ' transactions — about ' + rentFor(todo).toFixed(4) + ' SOL of rent', 'dim');

      // prove the shape before any wallet is asked to sign
      packs[0].tx.recentBlockhash = (await c.getLatestBlockhash('confirmed')).blockhash;
      const sim = await c.simulateTransaction(packs[0].tx);
      if (sim.value.err) throw new Error('simulation failed: ' + JSON.stringify(sim.value.err));
      log('First transaction simulates cleanly.', 'ok');

      let made = 0;
      for (let i = 0; i < packs.length; i += PER_BATCH) {
        const batch = packs.slice(i, i + PER_BATCH);
        const { blockhash } = await c.getLatestBlockhash('confirmed');
        batch.forEach((p) => { p.tx.recentBlockhash = blockhash; p.tx.feePayer = new PublicKey(walletKey); });
        log('batch ' + (Math.floor(i / PER_BATCH) + 1) + ' of ' + Math.ceil(packs.length / PER_BATCH) + ' — check your wallet', 'dim');
        const signed = await signMany(batch.map((p) => p.tx));

        const sent = [];
        for (let k = 0; k < signed.length; k++) {
          try { sent.push({ sig: await sendPaced(c, signed[k]), group: batch[k].group }); }
          catch (e) { log('  ' + batch[k].group.map((r) => r.symbol).join(', ') + ' not sent: ' + (e.message || e), 'bad'); }
          await sleep(1100);
        }
        const status = await confirmAll(c, sent.map((x) => x.sig));
        sent.forEach((x) => {
          const names = x.group.map((r) => r.symbol).join(', ');
          if (status[x.sig] === 'ok') { made += x.group.length; log('  ' + names + ' — created', 'ok'); }
          else log('  ' + names + ': ' + status[x.sig], 'bad');
        });
      }

      log('');
      log(made + ' of ' + todo.length + ' created. Checking the chain…', 'dim');
      await document.getElementById('check').onclick();
      const left = rows.filter((r) => !r.exists).length;
      log(left ? left + ' still missing — tick them and try again.' : 'Every ticked token now has a fee account.', left ? 'bad' : 'ok');
      log('Nothing else to do. The worker derives each fee account itself and checks the chain for it, ' +
        'so a new one starts collecting within about 15 minutes with no deploy and no code change.', 'gold');
      btn.textContent = 'Create the ticked accounts';
      btn.disabled = false;
    } catch (e) {
      log(e.message || 'Failed.', 'bad');
      btn.textContent = 'Create the ticked accounts';
      btn.disabled = false;
    }
  };

// The pick boxes are drawn as HTML strings; one listener serves them all.
document.addEventListener('change', function (e) {
  if (e.target.matches && e.target.matches('input.pick')) togglePick(e.target);
});
