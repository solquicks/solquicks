(function () {
  'use strict';

  // ?devnet=1 points the page at devnet for rehearsals. Only there may
  // ?program= name another deployment (a throwaway rehearsal copy); on mainnet
  // the program is fixed, so a crafted link cannot aim the admin at a lookalike.
  const params = new URLSearchParams(location.search);
  const DEVNET = params.get('devnet') === '1';
  const RPC = DEVNET ? 'https://api.devnet.solana.com' : 'https://solquicks-rpc-proxy.solquicks-45c.workers.dev';
  const CHAIN = DEVNET ? 'solana:devnet' : 'solana:mainnet';
  const PROGRAM = (DEVNET && params.get('program')) || 'DSWFRcF4Ky9Nw7RQUUa2M9nnXD4kRrbYGjegF7dyJ9B5';
  const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
  const ATA_PROGRAM = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
  const B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

  const w3 = () => window.solanaWeb3;
  const enc = (s) => new TextEncoder().encode(s);
  let provider = null, walletKey = null, cfg = null, found = null;
  let programKey, configPda;

  function log(msg, cls) {
    const el = document.getElementById('log');
    if (el.firstChild && el.firstChild.className === 'dim') el.textContent = '';
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.textContent = msg;
    el.appendChild(d);
    el.scrollTop = el.scrollHeight;
  }
  const $ = (id) => document.getElementById(id);
  const set = (id, v) => { $(id).textContent = v; };

  // The RPC proxy rejects web3.js's solana-client header in preflight, and has
  // no WebSocket, so confirmation is polled rather than subscribed.
  function conn() {
    const { Connection } = w3();
    return new Connection(RPC, {
      commitment: 'confirmed',
      fetchMiddleware: function (url, options, next) {
        if (options && options.headers) {
          delete options.headers['solana-client'];
          delete options.headers['Solana-Client'];
        }
        next(url, options);
      }
    });
  }

  function b58encode(bytes) {
    const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const digits = [0];
    for (let i = 0; i < input.length; i++) {
      let carry = input[i];
      for (let j = 0; j < digits.length; j++) {
        carry += digits[j] << 8;
        digits[j] = carry % 58;
        carry = (carry / 58) | 0;
      }
      while (carry) { digits.push(carry % 58); carry = (carry / 58) | 0; }
    }
    let out = '';
    for (let i = 0; i < input.length && input[i] === 0; i++) out += '1';
    for (let i = digits.length - 1; i >= 0; i--) out += B58_ALPHABET[digits[i]];
    return out;
  }

  function signatureOf(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value.signature === 'string') return value.signature;
    return b58encode((value && value.signature) || value);
  }

  async function confirmSignature(connection, signature) {
    for (let i = 0; i < 45; i++) {
      const st = await connection.getSignatureStatuses([signature]);
      const v = st && st.value && st.value[0];
      if (v && v.err) throw new Error('The transaction failed on chain: ' + JSON.stringify(v.err));
      if (v && (v.confirmationStatus === 'confirmed' || v.confirmationStatus === 'finalized')) return;
      await new Promise(function (r) { setTimeout(r, 1200); });
    }
    throw new Error('Not confirmed in time. Check ' + signature + ' before retrying.');
  }

  async function discriminator(name) {
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', enc('global:' + name)));
    return hash.slice(0, 8);
  }

  function discoverWallets() {
    const list = [];
    const register = function () {
      for (let i = 0; i < arguments.length; i++) {
        const w = arguments[i];
        if (w && w.features && w.features['standard:connect'] &&
            (w.chains || []).some(function (c) { return String(c).indexOf('solana') === 0; })) {
          list.push({ kind: 'standard', name: w.name, w: w });
        }
      }
    };
    try {
      window.addEventListener('wallet-standard:register-wallet', function (e) {
        try { e.detail({ register: register }); } catch (err) {}
      });
      window.dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: { register: register } }));
    } catch (e) {}

    const seen = {};
    list.forEach(function (f) { seen[f.name] = true; });
    [
      { name: 'Solflare', p: window.solflare },
      { name: 'Backpack', p: window.backpack },
      { name: 'Glow', p: window.glow },
      { name: 'Solana Wallet', p: window.solana }
    ].forEach(function (entry) {
      if (entry.p && typeof entry.p.connect === 'function' && !seen[entry.name]) {
        seen[entry.name] = true;
        list.push({ kind: 'injected', name: entry.name, w: entry.p });
      }
    });
    return list;
  }

  /// Asked, not assumed: the first wallet to register is whichever extension
  /// shouted loudest, and only the admin wallet can do anything here.
  function chooseWallet(list) {
    const box = $('wallet-choice');
    box.textContent = '';
    const label = document.createElement('span');
    label.className = 'dim';
    label.textContent = 'Which wallet is the vault admin? ';
    box.appendChild(label);
    list.forEach(function (w) {
      const b = document.createElement('button');
      b.textContent = w.name; // set as text: names come from the extensions
      b.onclick = function () {
        try { localStorage.setItem('stakeAdminWallet', w.name); } catch (e) {}
        box.hidden = true;
        $('connect').click();
      };
      box.appendChild(b);
    });
    box.hidden = false;
  }

  /// Config layout: discriminator 8, admin 32, treasury 32, collection 32,
  /// fee_lamports 8, total_staked 8, paused 1, bump 1.
  async function loadConfig() {
    const { PublicKey } = w3();
    const info = await conn().getAccountInfo(configPda);
    if (!info) {
      cfg = null;
      set('admin', 'not initialised');
      set('state', '–');
      set('total', '–');
      return;
    }
    if (!info.owner.equals(programKey) || info.data.length < 122) throw new Error('The config account does not look like moon-stake\'s.');
    const d = info.data;
    const view = new DataView(d.buffer, d.byteOffset, d.byteLength);
    cfg = {
      admin: new PublicKey(d.slice(8, 40)).toBase58(),
      total: view.getBigUint64(112, true),
      paused: d[120] === 1
    };
    set('admin', cfg.admin);
    set('state', cfg.paused ? 'PAUSED' : 'open');
    $('state').className = cfg.paused ? 'bad' : '';
    set('total', cfg.total.toString());
  }

  function refreshButtons() {
    const isAdmin = !!(cfg && walletKey && walletKey === cfg.admin);
    $('pause').disabled = !isAdmin || cfg.paused;
    $('resume').disabled = !isAdmin || !cfg.paused;
    $('lookup').disabled = !isAdmin;
    $('return').disabled = !isAdmin || !found;
  }

  async function send(instructions, what) {
    const { PublicKey, Transaction } = w3();
    const c = conn();
    const tx = new Transaction();
    instructions.forEach(function (ix) { tx.add(ix); });
    tx.feePayer = new PublicKey(walletKey);
    tx.recentBlockhash = (await c.getLatestBlockhash('confirmed')).blockhash;

    const sim = await c.simulateTransaction(tx);
    if (sim.value.err) {
      throw new Error('Simulation failed, nothing was sent: ' + JSON.stringify(sim.value.err) +
        (sim.value.logs ? '\n' + sim.value.logs.slice(-6).join('\n') : ''));
    }
    log('Simulated cleanly. Approve "' + what + '" in your wallet.', 'ok');

    let signature;
    if (provider.kind === 'injected' && provider.w.signAndSendTransaction) {
      const res = await provider.w.signAndSendTransaction(tx);
      signature = signatureOf(res.signature || res);
    } else if (provider.kind === 'injected' && provider.w.signTransaction) {
      const signed = await provider.w.signTransaction(tx);
      signature = await c.sendRawTransaction(signed.serialize());
    } else if (provider.kind === 'standard') {
      const feat = provider.w.features['solana:signAndSendTransaction'];
      if (!feat) throw new Error('This wallet cannot send transactions.');
      const out = await feat.signAndSendTransaction({
        account: provider.w.accounts[0],
        chain: CHAIN,
        transaction: tx.serialize({ requireAllSignatures: false, verifySignatures: false })
      });
      signature = signatureOf(out[0].signature);
    } else {
      throw new Error('This wallet cannot send transactions.');
    }
    log('Sent: ' + signature);
    await confirmSignature(c, signature);
    return signature;
  }

  async function setPaused(paused) {
    const { PublicKey, TransactionInstruction } = w3();
    const btn = $(paused ? 'pause' : 'resume');
    btn.disabled = true;
    try {
      const data = new Uint8Array(9);
      data.set(await discriminator('set_paused'), 0);
      data[8] = paused ? 1 : 0;
      await send([new TransactionInstruction({
        programId: programKey,
        keys: [
          { pubkey: new PublicKey(walletKey), isSigner: true, isWritable: false },
          { pubkey: configPda, isSigner: false, isWritable: true }
        ],
        data: data
      })], paused ? 'pause staking' : 'reopen staking');
      await loadConfig();
      log(cfg.paused ? 'Staking is PAUSED. Unstaking still works.' : 'Staking is open again.', 'ok');
    } catch (e) {
      log(e.message || String(e), 'bad');
    }
    refreshButtons();
  }

  // ---- startup -----------------------------------------------------------

  (function () {
    const { PublicKey } = w3();
    try {
      programKey = new PublicKey(PROGRAM);
    } catch (e) {
      log('The program address in this link is not valid.', 'bad');
      return;
    }
    configPda = PublicKey.findProgramAddressSync([enc('config')], programKey)[0];
    set('prog', PROGRAM);
    const net = $('net');
    if (DEVNET) {
      net.textContent = 'DEVNET rehearsal. Nothing here touches mainnet.';
    } else {
      net.className = 'net main';
      net.textContent = 'MAINNET. Actions here change the live vault.';
    }
    loadConfig().catch(function (e) { log('Could not read the vault: ' + (e.message || e), 'bad'); });
  })();

  $('connect').onclick = async function () {
    const list = discoverWallets();
    if (!list.length) { log('No Solana wallet found in this browser. On the Seeker, open this page in the wallet app\'s browser.', 'bad'); return; }
    let remembered = null;
    try { remembered = localStorage.getItem('stakeAdminWallet'); } catch (e) {}
    const chosen = remembered && list.filter(function (w) { return w.name === remembered; })[0];
    if (!chosen && list.length > 1) { chooseWallet(list); return; }
    const target = chosen || list[0];
    try {
      if (target.kind === 'standard') {
        const res = await target.w.features['standard:connect'].connect();
        const acct = (res && res.accounts && res.accounts[0]) || target.w.accounts[0];
        if (!acct) throw new Error('no account');
        walletKey = acct.address;
      } else {
        const res = await target.w.connect();
        const key = (res && res.publicKey ? res.publicKey : target.w.publicKey);
        if (!key) throw new Error('no account');
        walletKey = key.toString();
      }
      provider = target;
      set('you', walletKey);
      await loadConfig();
      if (!cfg) {
        log('The vault is not initialised yet, so there is nothing to administer.', 'bad');
      } else if (walletKey === cfg.admin) {
        log('Connected ' + target.name + '. This is the vault admin.', 'ok');
      } else {
        log('Connected ' + target.name + ', but this is not the vault admin. The admin is ' + cfg.admin + '.', 'bad');
      }
      const box = $('wallet-choice');
      box.textContent = '';
      const again = document.createElement('button');
      again.className = 'ghost';
      again.textContent = 'Use another wallet';
      again.onclick = function () {
        try { localStorage.removeItem('stakeAdminWallet'); } catch (e) {}
        walletKey = null;
        provider = null;
        set('you', 'not connected');
        refreshButtons();
        chooseWallet(discoverWallets());
      };
      box.appendChild(again);
      box.hidden = false;
    } catch (e) {
      log('Connection cancelled or failed: ' + (e.message || e), 'dim');
    }
    refreshButtons();
  };

  $('pause').onclick = function () { setPaused(true); };
  $('resume').onclick = function () { setPaused(false); };

  $('mint').oninput = function () { found = null; $('found').hidden = true; refreshButtons(); };

  /// StakeRecord layout: discriminator 8, owner 32, nft_mint 32, staked_at 8, bump 1.
  $('lookup').onclick = async function () {
    const { PublicKey } = w3();
    found = null;
    $('found').hidden = true;
    refreshButtons();
    let mint;
    try { mint = new PublicKey($('mint').value.trim()); } catch (e) { log('That is not a valid mint address.', 'bad'); return; }
    try {
      const record = PublicKey.findProgramAddressSync([enc('stake'), mint.toBytes()], programKey)[0];
      const info = await conn().getAccountInfo(record);
      if (!info) { log('That NFT is not staked in the vault.', 'bad'); return; }
      if (!info.owner.equals(programKey) || info.data.length < 81) { log('The stake record does not look like moon-stake\'s.', 'bad'); return; }
      const d = info.data;
      const owner = new PublicKey(d.slice(8, 40));
      if (!new PublicKey(d.slice(40, 72)).equals(mint)) { log('The stake record names a different NFT.', 'bad'); return; }
      const stakedAt = Number(new DataView(d.buffer, d.byteOffset, d.byteLength).getBigInt64(72, true));
      found = {
        mint: mint,
        owner: owner,
        record: record,
        vault: PublicKey.findProgramAddressSync([enc('vault'), mint.toBytes()], programKey)[0],
        ownerAta: PublicKey.findProgramAddressSync(
          [owner.toBytes(), new PublicKey(TOKEN_PROGRAM).toBytes(), mint.toBytes()], new PublicKey(ATA_PROGRAM))[0]
      };
      set('owner', owner.toBase58());
      set('since', new Date(stakedAt * 1000).toISOString().slice(0, 10));
      $('found').hidden = false;
      log('Found. It will go back to ' + owner.toBase58() + ', the wallet that staked it.', 'ok');
    } catch (e) {
      log('Could not look it up: ' + (e.message || e), 'bad');
    }
    refreshButtons();
  };

  $('return').onclick = async function () {
    const { PublicKey, TransactionInstruction, SystemProgram } = w3();
    if (!found) return;
    $('return').disabled = true;
    try {
      const admin = new PublicKey(walletKey);
      const token = new PublicKey(TOKEN_PROGRAM);
      // The owner may have closed their empty token account since staking.
      // Recreate it first (a no-op if it exists); the admin pays its rent.
      const createAta = new TransactionInstruction({
        programId: new PublicKey(ATA_PROGRAM),
        keys: [
          { pubkey: admin, isSigner: true, isWritable: true },
          { pubkey: found.ownerAta, isSigner: false, isWritable: true },
          { pubkey: found.owner, isSigner: false, isWritable: false },
          { pubkey: found.mint, isSigner: false, isWritable: false },
          { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
          { pubkey: token, isSigner: false, isWritable: false }
        ],
        data: new Uint8Array([1])
      });
      const giveBack = new TransactionInstruction({
        programId: programKey,
        keys: [
          { pubkey: admin, isSigner: true, isWritable: true },
          { pubkey: configPda, isSigner: false, isWritable: true },
          { pubkey: found.owner, isSigner: false, isWritable: true },
          { pubkey: found.record, isSigner: false, isWritable: true },
          { pubkey: found.vault, isSigner: false, isWritable: true },
          { pubkey: found.ownerAta, isSigner: false, isWritable: true },
          { pubkey: token, isSigner: false, isWritable: false }
        ],
        data: await discriminator('emergency_return')
      });
      await send([createAta, giveBack], 'return the Ranger');
      log('Returned to ' + found.owner.toBase58() + '.', 'ok');
      found = null;
      $('found').hidden = true;
      $('mint').value = '';
      await loadConfig();
    } catch (e) {
      log(e.message || String(e), 'bad');
    }
    refreshButtons();
  };
})();
