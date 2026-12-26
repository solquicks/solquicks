CREATE TABLE IF NOT EXISTS players (
  wallet     TEXT PRIMARY KEY,
  points     INTEGER NOT NULL DEFAULT 0,
  -- how many of `points` were bought with USDC and not yet spent. The points
  -- flip can only wager the rest (migration 014)
  bought     INTEGER NOT NULL DEFAULT 0,
  last_visit TEXT,
  migrated   INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  wallet TEXT NOT NULL,
  type   TEXT NOT NULL,
  points INTEGER NOT NULL,
  ts     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_wallet ON events(wallet, ts DESC);
CREATE INDEX IF NOT EXISTS idx_players_points ON players(points DESC);
CREATE TABLE IF NOT EXISTS stakes (
  wallet TEXT PRIMARY KEY,
  staked INTEGER NOT NULL DEFAULT 0,
  since  INTEGER NOT NULL DEFAULT 0,
  count  INTEGER NOT NULL DEFAULT 0,
  banked INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sessions (
  token   TEXT PRIMARY KEY,
  wallet  TEXT NOT NULL,
  expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS nonces (
  nonce   TEXT PRIMARY KEY,
  wallet  TEXT NOT NULL,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS staked_nfts (
  wallet TEXT NOT NULL,
  mint   TEXT NOT NULL,
  since  INTEGER NOT NULL,
  -- last time the worker saw this Ranger in this wallet on-chain (migration 005)
  verified_at INTEGER,
  PRIMARY KEY (wallet, mint)
);
-- one active stake per Ranger, whichever wallet holds it (migration 005)
CREATE UNIQUE INDEX IF NOT EXISTS staked_nfts_mint ON staked_nfts(mint);
CREATE TABLE IF NOT EXISTS payments (
  signature TEXT PRIMARY KEY,
  wallet    TEXT NOT NULL,
  lamports  INTEGER NOT NULL,
  purpose   TEXT NOT NULL,
  ts        INTEGER NOT NULL
);

-- Plushie points used to be granted for clicking "Buy Now", which awarded 500
-- points to anyone who clicked and never bought. Points are now tied to a code
-- issued per real store.fun order and redeemable exactly once.
CREATE TABLE IF NOT EXISTS plushie_codes (
  code        TEXT PRIMARY KEY,
  note        TEXT,
  created_at  INTEGER NOT NULL,
  redeemed_by TEXT,
  redeemed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_plushie_unredeemed ON plushie_codes(redeemed_at);

-- ── Everything below was added to production over time without being written
-- back here, so this file could not rebuild the live database. Recovered from the
-- live D1 schema on 2026-09-14; structure only, no data. Keep it in step: a table
-- created by hand in the dashboard and not added here is one a rebuild loses.

CREATE TABLE IF NOT EXISTS banner_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT NOT NULL UNIQUE, wallet TEXT,
  weeks INTEGER NOT NULL, starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL,
  total_usd REAL NOT NULL, sol_price REAL, lamports INTEGER, signature TEXT,
  status TEXT NOT NULL, approved INTEGER NOT NULL DEFAULT 0, hold_until INTEGER,
  name TEXT, contact TEXT, sponsor TEXT, headline TEXT, url TEXT, image_url TEXT,
  created_at INTEGER NOT NULL, paid_at INTEGER, reference TEXT, group_ref TEXT, site_slug TEXT,
  -- who this was quoted to, read back at settle (migration 020)
  pay_to TEXT,
  -- what we take, fixed when the price was quoted (migration 025)
  fee_usdc INTEGER,
  fee_to TEXT,
  fee_taken INTEGER);

CREATE TABLE IF NOT EXISTS banner_stats (slot TEXT NOT NULL, day TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, clicks INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (slot, day));

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT NOT NULL UNIQUE,
  wallet TEXT,
  type_id TEXT NOT NULL,
  mode TEXT NOT NULL,
  starts_at INTEGER,
  minutes INTEGER,
  base_usd REAL NOT NULL,
  rush_pct INTEGER NOT NULL DEFAULT 0,
  discount_pct INTEGER NOT NULL DEFAULT 0,
  total_usd REAL NOT NULL,
  sol_price REAL,
  lamports INTEGER,
  signature TEXT,
  status TEXT NOT NULL,
  hold_until INTEGER,
  name TEXT, contact TEXT, brief TEXT,
  created_at INTEGER NOT NULL, paid_at INTEGER, reference TEXT, group_ref TEXT, details TEXT, site_slug TEXT,
  -- who this was quoted to, read back at settle (migration 020)
  pay_to TEXT,
  -- set when this session was redeemed from a bundle rather than bought on its own
  bundle_ref TEXT,
  -- when the creator marked it dealt with, so it leaves Needs attention (023)
  handled_at INTEGER,
  -- when the creator agreed the time with the customer (024)
  time_confirmed_at INTEGER,
  fee_usdc INTEGER,
  fee_to TEXT,
  fee_taken INTEGER);

-- A basket paid for in one go. The bookings and ad runs inside it each hold
-- their own slot from the moment they are added; this row only carries the
-- single payment that settles all of them. starts_at is always NULL: a cart
-- has no time of its own, which is what lets it share the settlement path
-- with bookings and ad runs.
CREATE TABLE IF NOT EXISTS cart_groups (ref TEXT PRIMARY KEY, wallet TEXT, total_usd REAL NOT NULL, status TEXT NOT NULL, hold_until INTEGER, name TEXT, contact TEXT, created_at INTEGER NOT NULL, reference TEXT, signature TEXT, paid_at INTEGER, starts_at INTEGER, site_slug TEXT, pay_to TEXT,
  -- what we take, fixed when the price was quoted (migration 025)
  fee_usdc INTEGER,
  fee_to TEXT,
  fee_taken INTEGER);

CREATE TABLE IF NOT EXISTS collectibles (wallet TEXT PRIMARY KEY, asset TEXT NOT NULL UNIQUE, signature TEXT NOT NULL, minted_at INTEGER NOT NULL, points INTEGER NOT NULL DEFAULT 0);

-- which basket settled this row, if it was not paid for on its own
CREATE TABLE IF NOT EXISTS error_log (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, route TEXT, message TEXT);

CREATE TABLE IF NOT EXISTS flips (id INTEGER PRIMARY KEY AUTOINCREMENT, wallet TEXT NOT NULL, wager INTEGER NOT NULL, won INTEGER NOT NULL, ts INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS floor_snapshots (taken_at INTEGER PRIMARY KEY, source TEXT NOT NULL, floor_lamports INTEGER NOT NULL, listed INTEGER, volume_7d INTEGER);

CREATE TABLE IF NOT EXISTS health_log (ts INTEGER PRIMARY KEY, ok INTEGER NOT NULL, detail TEXT);

CREATE TABLE IF NOT EXISTS holder_positions (wallet TEXT PRIMARY KEY, count INTEGER NOT NULL, first_seen INTEGER NOT NULL, updated_at INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS holder_snapshots (taken_at INTEGER PRIMARY KEY, holders INTEGER NOT NULL, supply INTEGER NOT NULL, whales INTEGER NOT NULL, mid INTEGER NOT NULL, small INTEGER NOT NULL, top10_pct REAL);

CREATE TABLE IF NOT EXISTS kv_cache (k TEXT PRIMARY KEY, n INTEGER NOT NULL, ts INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS mission_draws (mission_id TEXT PRIMARY KEY, snapshot TEXT NOT NULL, snapshot_hash TEXT NOT NULL, total_tickets INTEGER NOT NULL, winner_count INTEGER NOT NULL, randomness TEXT, winners TEXT, draw_account TEXT, commit_signature TEXT, fulfill_signature TEXT, created_at INTEGER NOT NULL, drawn_at INTEGER);

CREATE TABLE IF NOT EXISTS mission_results (mission_id TEXT NOT NULL, wallet TEXT NOT NULL, tickets INTEGER NOT NULL, rangers INTEGER NOT NULL, ranger_days INTEGER NOT NULL, streak INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (mission_id, wallet));

CREATE TABLE IF NOT EXISTS mission_rewards (id INTEGER PRIMARY KEY AUTOINCREMENT, mission_id TEXT NOT NULL, wallet TEXT NOT NULL, kind TEXT NOT NULL, amount INTEGER NOT NULL DEFAULT 0, detail TEXT, claimed INTEGER NOT NULL DEFAULT 0, claimed_at INTEGER);

CREATE TABLE IF NOT EXISTS missions (id TEXT PRIMARY KEY, label TEXT NOT NULL, starts INTEGER NOT NULL, ends INTEGER NOT NULL, sponsor TEXT, prize TEXT, status TEXT NOT NULL DEFAULT 'open');

CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS swap_awards (signature TEXT PRIMARY KEY, wallet TEXT NOT NULL, usd REAL NOT NULL, points INTEGER NOT NULL, ts INTEGER NOT NULL);

CREATE INDEX IF NOT EXISTS idx_banner_run ON banner_bookings(starts_at, ends_at);
CREATE INDEX IF NOT EXISTS idx_bookings_starts ON bookings(starts_at);
CREATE INDEX IF NOT EXISTS idx_bookings_wallet ON bookings(wallet);
CREATE INDEX IF NOT EXISTS idx_error_ts ON error_log(ts);
CREATE INDEX IF NOT EXISTS idx_holder_positions_count ON holder_positions(count DESC);
CREATE INDEX IF NOT EXISTS idx_rewards_wallet ON mission_rewards(wallet, claimed);
CREATE INDEX IF NOT EXISTS idx_rl_expires ON rate_limits(expires);
CREATE INDEX IF NOT EXISTS idx_swap_awards_wallet ON swap_awards(wallet, ts);

-- Swap history, one row per swap made through the site. Every column is read
-- from the chain at record time; symbols and dollar value are kept as they were
-- then, since both change afterwards. fee_mint is null when no fee was paid.
CREATE TABLE IF NOT EXISTS swaps (signature TEXT PRIMARY KEY, wallet TEXT NOT NULL, in_mint TEXT NOT NULL, in_symbol TEXT, in_amount REAL NOT NULL, out_mint TEXT NOT NULL, out_symbol TEXT, out_amount REAL NOT NULL, usd REAL, fee_mint TEXT, fee_amount REAL, fee_bps INTEGER, saved_usd REAL NOT NULL DEFAULT 0, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_swaps_wallet ON swaps(wallet, ts);

-- Weekly swap leaderboard prizes, one row per place per week. The primary key is
-- what stops a second run of the scheduled job paying anyone twice.
CREATE TABLE IF NOT EXISTS swap_weekly_awards (week TEXT NOT NULL, rank INTEGER NOT NULL, wallet TEXT NOT NULL, usd REAL NOT NULL, points INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (week, rank));
CREATE INDEX IF NOT EXISTS idx_swaps_ts ON swaps(ts);

-- ── savings ─────────────────────────────────────────────────────────────────
-- Deposits into and withdrawals out of Reflect. The signature is the key, so a
-- page that retries a record cannot write the same one twice. Nothing here is
-- the source of truth for a balance — that is read from the chain — this is
-- only so somebody can see what they did and when.
CREATE TABLE IF NOT EXISTS savings (
  signature TEXT PRIMARY KEY,
  wallet TEXT NOT NULL,
  side TEXT NOT NULL,              -- 'in' or 'out'
  amount REAL NOT NULL,            -- USDC, as a person reads it
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_savings_wallet ON savings(wallet, ts);

-- The USDC+ exchange rate, recorded every half hour. Reflect publishes no APY
-- of its own — their endpoint answers 404 — but the rate a token redeems at is
-- the yield, so the rate over time is the yield over time. Two readings far
-- enough apart give a real number rather than a borrowed one.
CREATE TABLE IF NOT EXISTS savings_rate (ts INTEGER PRIMARY KEY, rate REAL NOT NULL);

-- ── invites ─────────────────────────────────────────────────────────────────
-- A wallet shares a code; wallets that arrive through it are tied to it for
-- good, and every swap they make pays the referrer a share of the fee this site
-- collected. Nothing is ever paid for a signup — see
-- docs/ranger-referrals-design.md for why that single rule is what makes the
-- whole thing unfarmable without any identity checks.

-- One code per wallet, handed out the first time it is asked for.
CREATE TABLE IF NOT EXISTS invite_codes (wallet TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, created_at INTEGER NOT NULL);

-- Who brought whom. One referrer per wallet, first touch, never reassigned —
-- the primary key is what enforces that. bonus_paid marks the referee's one-off
-- points, which are earned by swapping rather than by arriving.
CREATE TABLE IF NOT EXISTS invites (wallet TEXT PRIMARY KEY, referrer TEXT NOT NULL, code TEXT NOT NULL, bound_at INTEGER NOT NULL, bonus_paid INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS idx_invites_referrer ON invites(referrer);

-- What a referred swap earned its referrer. Keyed by the swap's signature, so a
-- reconciler that walks the same transaction twice cannot pay for it twice.
-- share_pct is stored rather than recomputed: the rate depends on whether the
-- referrer held a Ranger at the time, and that changes.
CREATE TABLE IF NOT EXISTS invite_earnings (signature TEXT PRIMARY KEY, referrer TEXT NOT NULL, referee TEXT NOT NULL, usd REAL NOT NULL, points INTEGER NOT NULL DEFAULT 0, share_pct INTEGER NOT NULL, fee_usd REAL NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_invite_earnings_referrer ON invite_earnings(referrer, ts);

-- A request to be paid out. Claimed, not airdropped: this row is what is owed,
-- and it is settled by hand in USDC. Nothing here signs anything.
CREATE TABLE IF NOT EXISTS invite_claims (id INTEGER PRIMARY KEY AUTOINCREMENT, wallet TEXT NOT NULL, usd REAL NOT NULL, status TEXT NOT NULL, requested_at INTEGER NOT NULL, paid_at INTEGER, signature TEXT);
CREATE INDEX IF NOT EXISTS idx_invite_claims_wallet ON invite_claims(wallet, requested_at);

-- ── creator launchpad ───────────────────────────────────────────────────────
-- A creator fills in a short flow and comes out with a working site of their
-- own at <slug>.solquicks.com. Invite only, so the code is checked before any
-- of it starts.

CREATE TABLE IF NOT EXISTS launch_invites (code TEXT PRIMARY KEY, note TEXT, created_at INTEGER NOT NULL, used_by TEXT, used_at INTEGER);

-- One row is one creator's whole site. Everything the page needs to render as
-- theirs rather than as this one, which is why the template can be a single
-- file serving every creator.
--
-- The percentages are stored per site rather than assumed: a creator can move
-- more of their revenue into their domain token later, and what they were on
-- when they launched should not be rewritten by a later change of policy.
CREATE TABLE IF NOT EXISTS sites (
  slug TEXT PRIMARY KEY,
  wallet TEXT NOT NULL,
  name TEXT NOT NULL,
  handle TEXT,
  tagline TEXT,
  avatar TEXT,
  top_tabs TEXT NOT NULL,
  more_tabs TEXT NOT NULL,
  -- The links on their contact page, as [{id, name, label, href}]. Built from
  -- what they typed rather than stored as typed, so the page never has to
  -- decide what a handle means.
  socials TEXT NOT NULL DEFAULT '[]',
  -- Their colours, heading typeface and pixel-art flag as JSON (cleanBrand).
  -- Null is the house look.
  brand TEXT,
  domain TEXT,
  -- The creator's own domain is a claim until a TXT record proves it. An
  -- unverified claim routes nothing and reserves nothing: see migration 027.
  domain_proof TEXT,
  domain_verified_at INTEGER,
  -- When it was last looked at, which is not when it was last confirmed: see
  -- migration 027. Without it the recheck queue starves on unanswerable names.
  domain_checked_at INTEGER,
  domain_misses INTEGER NOT NULL DEFAULT 0,
  domain_unknown_since INTEGER,
  -- Their own opening hours. Null hours_tz means not set up, and a service
  -- that needs a time then offers none rather than offering mine.
  -- hours_days is a JSON array of weekday numbers, Sunday 0 to Saturday 6.
  -- Where the money goes, when that is not the owner wallet. Null means the
  -- owner is paid. Only ever a destination: it never signs in, edits the site
  -- or moderates anything. See ownerOf and payeeFor.
  payout_wallet TEXT,
  -- When ownership last moved, so a payout change can be held after it.
  owner_changed_at INTEGER,
  -- When the payout wallet last cancelled a change its owner asked for. Null
  -- is the ordinary case; set, it means the owner's next request is held.
  payee_refused_at INTEGER,
  -- The owner's stop button. Set, the site quotes nothing new; orders already
  -- quoted still settle, to the address each was shown.
  payments_paused_at INTEGER,
  hours_tz TEXT,
  hours_open INTEGER,
  hours_close INTEGER,
  hours_days TEXT,
  invite_code TEXT NOT NULL,
  usdc_pct INTEGER NOT NULL,
  token_pct INTEGER NOT NULL,
  platform_pct INTEGER NOT NULL,
  -- Written from PLANS when a site is created or upgraded, never by its owner.
  plan TEXT,
  swap_pct INTEGER NOT NULL DEFAULT 25,
  renewals_included_until INTEGER,
  status TEXT NOT NULL DEFAULT 'live',
  created_at INTEGER NOT NULL,
  -- The last community takeover applied, and when. See migration 032.
  takeover_pass INTEGER,
  taken_over_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_sites_wallet ON sites(wallet);
CREATE UNIQUE INDEX IF NOT EXISTS idx_sites_domain_verified
  ON sites(domain) WHERE domain IS NOT NULL AND domain_verified_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sites_domain_any ON sites(domain) WHERE domain IS NOT NULL;

-- A bundle of sessions, bought at once and cheaper per session. The money
-- lives here; each session redeemed from it is an ordinary row in `bookings`
-- with bundle_ref pointing back, priced at zero because it is already paid.
-- Credits are counted from those rows, never stored, so a tally cannot drift.
CREATE TABLE IF NOT EXISTS bundles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT NOT NULL UNIQUE,
  wallet TEXT,
  bundle_id TEXT NOT NULL,
  type_id TEXT NOT NULL,
  qty INTEGER NOT NULL,
  base_usd REAL NOT NULL,
  discount_pct INTEGER NOT NULL DEFAULT 0,
  total_usd REAL NOT NULL,
  signature TEXT,
  status TEXT NOT NULL,
  hold_until INTEGER,
  -- starts counting from the day it is paid for, not the day it is bought
  expires_at INTEGER,
  name TEXT, contact TEXT, brief TEXT,
  created_at INTEGER NOT NULL, paid_at INTEGER, reference TEXT, group_ref TEXT, site_slug TEXT,
  -- who this was quoted to, read back at settle (migration 020)
  pay_to TEXT,
  -- never reserves time of its own; here so the settle statement binds alike
  starts_at INTEGER,
  -- what we take, fixed when the price was quoted (migration 025)
  fee_usdc INTEGER,
  fee_to TEXT,
  fee_taken INTEGER);
CREATE INDEX IF NOT EXISTS bundles_status ON bundles(status);
CREATE INDEX IF NOT EXISTS bookings_bundle ON bookings(bundle_ref);

-- Which Google Calendar event stands for which booking. Keyed by the booking
-- so a settle that runs twice updates one event instead of creating a second.
CREATE TABLE IF NOT EXISTS calendar_events (
  booking_ref TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  synced_at INTEGER NOT NULL);

-- Signatures the page handed over before confirming, so the scheduled sweep can
-- finish recording a swap whatever happens to the browser. Recording used to
-- happen only in the page after confirmation, so closing the tab lost the swap
-- and its points for good. Rows are deleted as soon as they are recorded, or
-- once they are too old to ever land.
CREATE TABLE IF NOT EXISTS pending_swaps (
  signature TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  last_try INTEGER);
CREATE INDEX IF NOT EXISTS pending_swaps_age ON pending_swaps(created_at);

-- Fox Points bought with USDC. The money is verified on chain against this
-- row's reference before any point is credited, and the status flip from
-- 'held' is the lock that stops a second confirm paying twice.
CREATE TABLE IF NOT EXISTS point_purchases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT NOT NULL UNIQUE,
  wallet TEXT NOT NULL,
  usd REAL NOT NULL,
  bonus_pct INTEGER NOT NULL DEFAULT 0,
  points INTEGER NOT NULL,
  status TEXT NOT NULL,
  hold_until INTEGER,
  signature TEXT,
  created_at INTEGER NOT NULL,
  paid_at INTEGER,
  reference TEXT);
CREATE INDEX IF NOT EXISTS point_purchases_wallet ON point_purchases(wallet);

-- Moon Rangers (migrations/004-game-tables.sql). One row per match the game
-- server reported; the first match/end fixes the result.
CREATE TABLE IF NOT EXISTS game_match_records (
  id TEXT PRIMARY KEY,
  map TEXT,
  mode TEXT NOT NULL DEFAULT 'tdm',
  winning_team TEXT,
  started_at INTEGER NOT NULL,
  ended_at INTEGER);

-- One row per player per match. The primary key is the lock that stops a
-- replayed match/end paying anyone twice. ended_at is copied from the match so
-- the period leaderboards need no join.
CREATE TABLE IF NOT EXISTS game_match_awards (
  match_id TEXT NOT NULL,
  wallet TEXT NOT NULL,
  team TEXT NOT NULL,
  hero TEXT,
  kills INTEGER NOT NULL DEFAULT 0,
  deaths INTEGER NOT NULL DEFAULT 0,
  won INTEGER NOT NULL DEFAULT 0,
  fp_awarded INTEGER NOT NULL DEFAULT 0,
  ended_at INTEGER NOT NULL,
  PRIMARY KEY (match_id, wallet));
CREATE INDEX IF NOT EXISTS game_match_awards_ended ON game_match_awards(ended_at);
CREATE INDEX IF NOT EXISTS game_match_awards_wallet ON game_match_awards(wallet);

-- Challenges and the daily share bonus, once per wallet per period. period_key
-- is YYYY-MM-DD for a daily, YYYY-Www (ISO week) for a weekly.
CREATE TABLE IF NOT EXISTS game_challenge_claims (
  wallet TEXT NOT NULL,
  challenge_id TEXT NOT NULL,
  fp_awarded INTEGER NOT NULL DEFAULT 0,
  claimed_at INTEGER NOT NULL,
  period_key TEXT NOT NULL,
  PRIMARY KEY (wallet, challenge_id, period_key));

-- Game points waiting for review (migrations/005). earned -> claimed -> approved | rejected.
CREATE TABLE IF NOT EXISTS game_pending_points (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  wallet TEXT NOT NULL,
  source TEXT NOT NULL,          -- 'match' | 'challenge' | 'share'
  source_id TEXT NOT NULL,       -- match id, or challenge id + ':' + period
  base_fp INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'earned',  -- earned | claimed | approved | rejected
  boost REAL,                    -- 1.25 for a verified holder at approval, else 1
  awarded_fp INTEGER,            -- what was actually credited
  note TEXT,
  created_at INTEGER NOT NULL,
  claimed_at INTEGER,
  decided_at INTEGER,
  UNIQUE (wallet, source, source_id));
CREATE INDEX IF NOT EXISTS game_pending_points_status ON game_pending_points(status, claimed_at);
CREATE INDEX IF NOT EXISTS game_pending_points_wallet ON game_pending_points(wallet, status);

-- GeckoTerminal snapshots for the Swap tab: 'tokens' (popular-token prices)
-- and 'trending:1h' / 'trending:6h' / 'trending:24h'. Written by the cron.
CREATE TABLE IF NOT EXISTS market_cache (k TEXT PRIMARY KEY, body TEXT NOT NULL, fetched_at INTEGER NOT NULL);

-- xStocks: the token's price against the stock it tracks, every half hour,
-- kept two weeks (migrations/007-stock-gaps.sql). gap_bps is + when the token
-- costs more than the stock. market_open marks readings taken in NYSE hours,
-- the only ones that count towards what a normal gap is.
CREATE TABLE IF NOT EXISTS stock_gaps (ts INTEGER NOT NULL, mint TEXT NOT NULL, gap_bps REAL NOT NULL, token_price REAL NOT NULL, stock_price REAL NOT NULL, market_open INTEGER NOT NULL, PRIMARY KEY (mint, ts));
-- Profiles, so somebody can join the community with an email and no wallet,
-- and the community wishlist that hangs off them.
--
-- A profile may carry a wallet, an email, or both. Nobody is forced to give an
-- email, but a wishlist item cannot work without one: the only way to ask a
-- member for a delivery address at the moment somebody buys for them is to
-- write to them. So an email, verified, is what a wishlist needs - not what a
-- profile needs.
CREATE TABLE IF NOT EXISTS profiles (
  id          TEXT PRIMARY KEY,
  wallet      TEXT,
  email       TEXT,
  email_ok    INTEGER NOT NULL DEFAULT 0,
  handle      TEXT,
  -- Superseded by `handle` and no longer written (migrations/012). A member
  -- needs one name, not two.
  display     TEXT,
  bio         TEXT,
  -- The picture, and where it came from: 'nft' or 'upload' (migrations/012).
  -- avatar_mint is kept for an NFT so holding can be re-checked daily — without
  -- it the Moon Ranger bonus would keep paying after the Ranger was sold.
  avatar      TEXT,
  avatar_kind TEXT,
  avatar_mint TEXT,
  x_handle    TEXT,
  website     TEXT,
  -- Consent to be emailed, captured with the address itself. Nothing bulk may
  -- be sent to a 0.
  newsletter    INTEGER NOT NULL DEFAULT 0,
  newsletter_at INTEGER,
  -- "Everything before this is read": one write when they open the tab,
  -- instead of a row per message.
  announcements_seen_at INTEGER,
  site_slug   TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
-- Partial, so many profiles may have no wallet and no email, but no two
-- profiles can share one. Without this, a second sign-in makes a second person.
CREATE UNIQUE INDEX IF NOT EXISTS profiles_wallet ON profiles(wallet) WHERE wallet IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_email  ON profiles(email)  WHERE email  IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_handle ON profiles(handle) WHERE handle IS NOT NULL;
-- Rewarding a Moon Ranger used as a profile picture: 10 points a day on top of
-- the 100 a staked Ranger already earns. One row per profile per day, so a job
-- that runs twice cannot pay twice.
-- The owner's line to their community: news, deals and promos, read by
-- members in their profile.
CREATE TABLE IF NOT EXISTS announcements (
  id         TEXT PRIMARY KEY,
  -- '' is the main site, so one index serves both and a creator's post can
  -- never leak onto another's page.
  site       TEXT NOT NULL DEFAULT '',
  kind       TEXT NOT NULL DEFAULT 'news',
  title      TEXT NOT NULL,
  body       TEXT NOT NULL,
  emailed    INTEGER NOT NULL DEFAULT 0,
  email_sent INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_announcements_site ON announcements(site, created_at DESC);

CREATE TABLE IF NOT EXISTS avatar_bonus_days (
  profile_id TEXT NOT NULL,
  day        TEXT NOT NULL,
  mint       TEXT NOT NULL,
  points     INTEGER NOT NULL,
  at         INTEGER NOT NULL,
  PRIMARY KEY (profile_id, day));

-- Sign-in by email, kept apart from the wallet `sessions` table on purpose.
-- An email session proves an inbox, not a key, so it must never be able to
-- reach anything that moves money. Keeping the two tables separate means a
-- money path that asks getSession() can never be satisfied by an email login.
CREATE TABLE IF NOT EXISTS profile_sessions (
  token      TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  expires    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS profile_sessions_profile ON profile_sessions(profile_id);

-- One-time codes for proving an address. The code itself is never stored, only
-- its hash, so a reader of this table cannot sign in as anybody.
CREATE TABLE IF NOT EXISTS email_codes (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL,
  code_hash  TEXT NOT NULL,
  profile_id TEXT,
  tries      INTEGER NOT NULL DEFAULT 0,
  used       INTEGER NOT NULL DEFAULT 0,
  expires    INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS email_codes_email ON email_codes(email, created_at);

-- An item someone would like bought for them. Only a country and a postal code
-- live here: that is all SP3ND needs to price a product and say whether it can
-- be delivered at all, and a postal code is not a home. The street address is
-- asked for by email at the moment of purchase, used once, and not kept.
CREATE TABLE IF NOT EXISTS wishlist_items (
  id          TEXT PRIMARY KEY,
  profile_id  TEXT NOT NULL,
  site_slug   TEXT,
  kind        TEXT NOT NULL DEFAULT 'community',
  url         TEXT NOT NULL,
  title       TEXT,
  -- `note` is the member's reason for wanting it; `summary` is what the thing
  -- actually is. Both are needed: the reason only lands once you know the
  -- object. See migrations/016.
  note        TEXT,
  summary     TEXT,
  -- A small data URL, never a link to somebody else's server.
  image       TEXT,
  -- The member's own rough figure, shown as "~$99" and never as a promise.
  price_usd   REAL,
  country     TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'open',
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS wishlist_items_site ON wishlist_items(site_slug, kind, status, created_at);
CREATE INDEX IF NOT EXISTS wishlist_items_profile ON wishlist_items(profile_id, status);
-- Somebody buying an item off the community wishlist.
--
-- The order of events is the whole point: a buyer claims an item, the member
-- it belongs to is asked by email for a delivery address, SP3ND prices it for
-- real with that address, and only then is the buyer asked to pay. Nobody is
-- ever out of pocket for a parcel that cannot be delivered, and the site never
-- holds money it might have to give back.
--
-- No home address is stored here. The member's street address is posted
-- straight on to SP3ND in the same request it arrives in, and what comes back
-- is an order id. `pay_to` below is SP3ND's USDC wallet for this order - a
-- payment destination, not anybody's home.
CREATE TABLE IF NOT EXISTS wishlist_claims (
  id            TEXT PRIMARY KEY,
  item_id       TEXT NOT NULL,
  site_slug     TEXT,
  buyer_profile TEXT NOT NULL,
  buyer_wallet  TEXT,
  -- asking   - waiting on the member for a delivery address
  -- reviewing- SP3ND's team is quoting it by hand; a normal state, not a fault
  -- quoted   - SP3ND has priced it; the buyer owes this exact amount
  -- paid     - the buyer's payment landed and SP3ND was told
  -- lapsed   - the member never answered, so the item went back on the list
  -- cancelled- the buyer backed out
  -- failed   - SP3ND could not deliver to that address; nobody paid anything
  status        TEXT NOT NULL DEFAULT 'asking',
  ask_hash      TEXT,
  ask_expires   INTEGER,
  cart_id       TEXT,
  order_id      TEXT,
  order_number  TEXT,
  -- Cents, because SP3ND prices to the cent and a float would not survive the
  -- trip. The fee is this site's cut, worked out from the total SP3ND set.
  total_cents   INTEGER,
  fee_cents     INTEGER,
  currency      TEXT,
  pay_to        TEXT,
  memo          TEXT,
  signature     TEXT,
  failure       TEXT,
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS wishlist_claims_item ON wishlist_claims(item_id, status);
CREATE INDEX IF NOT EXISTS wishlist_claims_buyer ON wishlist_claims(buyer_profile, status);
-- One live claim per item, so two buyers cannot both be told it is theirs.
CREATE UNIQUE INDEX IF NOT EXISTS wishlist_claims_open ON wishlist_claims(item_id)
  WHERE status IN ('asking', 'reviewing', 'quoted');

-- Moon Rangers shop (migrations/008). One row per skin a wallet owns; the
-- primary key is what stops a skin being bought twice.
CREATE TABLE IF NOT EXISTS game_shop_owned (
  wallet TEXT NOT NULL,
  item_id TEXT NOT NULL,
  price INTEGER NOT NULL,
  bought_at INTEGER NOT NULL,
  PRIMARY KEY (wallet, item_id));

-- Moon Rangers ranked (migrations/008). Elo rating per wallet; every result
-- row is keyed on (match, wallet) so a replayed report never counts twice.
CREATE TABLE IF NOT EXISTS game_ranked (
  wallet TEXT PRIMARY KEY,
  rating INTEGER NOT NULL DEFAULT 1000,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  matches INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS game_ranked_rating ON game_ranked(rating DESC);
CREATE TABLE IF NOT EXISTS game_ranked_results (
  match_id TEXT NOT NULL,
  wallet TEXT NOT NULL,
  team TEXT NOT NULL,
  won INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  rating_after INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (match_id, wallet));

-- A creator's own rate card.
--
-- Until a site has rows here it sells no services at all: /api/booking/types
-- answers with an empty card rather than falling back to solquicks's own. A
-- creator who has not set their prices must never be quietly selling mine at
-- my prices into their wallet.
--
-- `ref` is what the page and a hold use to name a service, and it is unique
-- per site rather than globally, so two creators may both have a "space".
CREATE TABLE IF NOT EXISTS site_services (
  id TEXT PRIMARY KEY,
  site_slug TEXT NOT NULL,
  ref TEXT NOT NULL,
  name TEXT NOT NULL,
  -- 'slot' picks a time, 'async' is agreed afterwards, 'enquiry' takes no money
  mode TEXT NOT NULL,
  minutes INTEGER NOT NULL DEFAULT 60,
  price_usd REAL NOT NULL,
  blurb TEXT,
  includes TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_site_services_ref ON site_services(site_slug, ref);
CREATE INDEX IF NOT EXISTS idx_site_services_site ON site_services(site_slug, active, sort);

-- A creator's own merch.
--
-- This site's shop is one product read from store.fun's public feed, and the
-- buying happens over there. A creator's is the same idea: they list what they
-- sell and where it is bought. We do not take the payment, for them or for
-- ourselves, so this is a catalogue rather than a checkout.
--
-- The point of the table is that /api/store?site=... must never answer with
-- solquicks's plushie. A creator who has listed nothing has an empty shop.
CREATE TABLE IF NOT EXISTS site_products (
  id TEXT PRIMARY KEY,
  site_slug TEXT NOT NULL,
  ref TEXT NOT NULL,
  name TEXT NOT NULL,
  price_usdc REAL NOT NULL,
  -- where it is actually bought; null means "ask me"
  url TEXT,
  image TEXT,
  -- null means they do not count stock
  quantity INTEGER,
  sold INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_site_products_ref ON site_products(site_slug, ref);
CREATE INDEX IF NOT EXISTS idx_site_products_site ON site_products(site_slug, active, sort);

-- Who a payment was quoted to, written when the price is locked. The settle
-- reads this rather than resolving the site's wallet again, so a payout change
-- cannot refuse a customer's payment after they have made it.
-- (migration 020; added to the four tables above by ALTER)

CREATE TABLE IF NOT EXISTS payout_nonces (
  nonce      TEXT PRIMARY KEY,
  site_slug  TEXT NOT NULL,
  old_wallet TEXT NOT NULL,
  new_wallet TEXT NOT NULL,
  expires    INTEGER NOT NULL,
  used_at    INTEGER
);
CREATE INDEX IF NOT EXISTS idx_payout_nonces_site ON payout_nonces(site_slug, expires);

-- A payout change waiting out its 24 hours. new_wallet null means going back
-- to being paid at the owner wallet.
CREATE TABLE IF NOT EXISTS payout_changes (
  id            TEXT PRIMARY KEY,
  site_slug     TEXT NOT NULL,
  new_wallet    TEXT,
  requested_by  TEXT NOT NULL,
  effective_at  INTEGER NOT NULL,
  applied_at    INTEGER,
  cancelled_at  INTEGER,
  -- Set when the payout wallet has already stopped a change this owner asked
  -- for. The row waits for a person instead of for the clock: neither side
  -- should win a dispute by repeating itself.
  held_at       INTEGER,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payout_changes_due
  ON payout_changes(site_slug, applied_at, cancelled_at, effective_at);
-- One waiting change per site, enforced here rather than by a read-then-write
-- at the endpoint, which two requests started at the same instant both pass.
CREATE UNIQUE INDEX IF NOT EXISTS idx_payout_changes_one_waiting
  ON payout_changes(site_slug) WHERE applied_at IS NULL AND cancelled_at IS NULL;

-- Requests to change where the money goes, apart from the ones that hand a
-- whole site over, so neither endpoint can find the other's.
CREATE TABLE IF NOT EXISTS payee_nonces (
  nonce       TEXT PRIMARY KEY,
  site_slug   TEXT NOT NULL,
  owner       TEXT NOT NULL,
  new_wallet  TEXT,
  expires     INTEGER NOT NULL,
  used_at     INTEGER
);
CREATE INDEX IF NOT EXISTS idx_payee_nonces_site ON payee_nonces(site_slug, expires);

-- What we owe a buyer back after a split payment was refunded (migration 025).
CREATE TABLE IF NOT EXISTS refunds_owed (
  ref TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  site_slug TEXT,
  buyer TEXT NOT NULL,
  reference TEXT,
  usdc INTEGER NOT NULL,
  fee_to TEXT,
  group_ref TEXT,
  signature TEXT,
  created_at INTEGER NOT NULL,
  returned_at INTEGER,
  returned_signature TEXT
);
CREATE INDEX IF NOT EXISTS refunds_owed_open ON refunds_owed (returned_at, created_at);
CREATE INDEX IF NOT EXISTS refunds_owed_group ON refunds_owed (group_ref);
-- One transaction closes one debt, ever. Without this a single payment to a
-- buyer owed twice closed both of their debts at once.
CREATE UNIQUE INDEX IF NOT EXISTS refunds_owed_returned_sig
  ON refunds_owed (returned_signature) WHERE returned_signature IS NOT NULL;

-- Creator checkout (migration 028).
CREATE TABLE IF NOT EXISTS plan_orders (
  ref TEXT PRIMARY KEY,
  account_wallet TEXT NOT NULL,
  plan TEXT NOT NULL,
  batch INTEGER NOT NULL,
  -- micro-USDC, fixed when the order was quoted
  list_units INTEGER NOT NULL,
  discount_units INTEGER NOT NULL DEFAULT 0,
  total_units INTEGER NOT NULL,
  code TEXT,
  reference TEXT NOT NULL UNIQUE,
  pay_to TEXT NOT NULL,
  -- held, paid, refunded, lapsed
  status TEXT NOT NULL,
  hold_until INTEGER NOT NULL,
  signature TEXT UNIQUE,
  -- the wallet the USDC left, which is who a refund goes to
  paid_from TEXT,
  agreement_version TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  paid_at INTEGER,
  checked_at INTEGER,
  -- the last payment carrying this reference that was read and dealt with
  read_to TEXT,
  -- 1 while there is more on it than we have read, which keeps it watched
  behind INTEGER NOT NULL DEFAULT 0,
  domain_name TEXT,
  -- what the creator pays for it, in micro-USDC, already inside total_units
  domain_units INTEGER NOT NULL DEFAULT 0,
  domain_renewal_cents INTEGER
);
CREATE INDEX IF NOT EXISTS plan_orders_wallet ON plan_orders (account_wallet, created_at);
CREATE INDEX IF NOT EXISTS plan_orders_status ON plan_orders (status, hold_until);
CREATE INDEX IF NOT EXISTS plan_orders_code ON plan_orders (code) WHERE code IS NOT NULL;
CREATE INDEX IF NOT EXISTS plan_orders_created ON plan_orders (created_at);

-- source_ref is UNIQUE: one order, or one burn, can never entitle twice.
CREATE TABLE IF NOT EXISTS entitlements (
  id TEXT PRIMARY KEY,
  wallet TEXT NOT NULL,
  plan TEXT NOT NULL,
  source TEXT NOT NULL,
  source_ref TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  spent_by_site TEXT,
  spent_at INTEGER,
  voided_at INTEGER,
  void_mark TEXT
);
CREATE INDEX IF NOT EXISTS entitlements_wallet ON entitlements (wallet);

-- plans is stored as ,pro,fox, so one plan's name can be matched whole.
CREATE TABLE IF NOT EXISTS checkout_codes (
  code TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  off_units INTEGER,
  plans TEXT NOT NULL,
  max_uses INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  disabled_at INTEGER,
  note TEXT,
  created_at INTEGER NOT NULL
);

-- Buying a creator's domain (migration 029).
CREATE TABLE IF NOT EXISTS domain_purchases (
  id TEXT PRIMARY KEY,
  -- one purchase for each paid order
  plan_ref TEXT NOT NULL UNIQUE,
  account_wallet TEXT NOT NULL,
  name TEXT NOT NULL,
  -- US cents, as quoted to the creator
  price_cents INTEGER NOT NULL,
  renewal_cents INTEGER NOT NULL,
  -- waiting, approved, buying, bought, refused, failed, unknown, returned, cancelled
  state TEXT NOT NULL,
  approved_until INTEGER,
  buying_at INTEGER,
  order_id TEXT,
  -- a short code only. Never a message: an error can repeat what was typed.
  error_code TEXT,
  bought_at INTEGER,
  checked_at INTEGER,
  created_at INTEGER NOT NULL,
  -- after it is bought: see migration 030
  dns_proof TEXT,
  attached_at INTEGER,
  confirm_by INTEGER,
  confirmed_at INTEGER,
  expires_at INTEGER,
  looked_at INTEGER
);
-- One live purchase of a name, whoever asked for it.
CREATE UNIQUE INDEX IF NOT EXISTS domain_purchases_name
  ON domain_purchases (name) WHERE state IN ('buying', 'unknown', 'bought');
CREATE INDEX IF NOT EXISTS domain_purchases_state ON domain_purchases (state, created_at);
CREATE INDEX IF NOT EXISTS domain_purchases_wallet ON domain_purchases (account_wallet, created_at);
CREATE INDEX IF NOT EXISTS domain_purchases_spent ON domain_purchases (buying_at);

-- Which token votes on a site, and the takeovers that have happened (032).
CREATE TABLE IF NOT EXISTS site_tokens (
  site_slug     TEXT PRIMARY KEY,
  mint          TEXT NOT NULL,
  symbol        TEXT,
  decimals      INTEGER NOT NULL,
  -- which rules the owner accepted, who they were and when
  rules_version TEXT NOT NULL,
  accepted_by   TEXT NOT NULL,
  accepted_at   INTEGER NOT NULL,
  -- proposals numbered below this were there before the rules were accepted
  first_index   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS site_takeovers (
  site_slug   TEXT NOT NULL,
  proposal    TEXT NOT NULL,
  pass_number INTEGER NOT NULL,
  old_wallet  TEXT NOT NULL,
  new_wallet  TEXT NOT NULL,
  -- when the last owner got the site, by a sale or an earlier takeover: null
  -- if it was always theirs
  owned_since INTEGER,
  opened_at   INTEGER NOT NULL,
  passed_at   INTEGER NOT NULL,
  applied_at  INTEGER NOT NULL,
  PRIMARY KEY (site_slug, proposal)
);

-- What the last owner of a site owes customers whose orders a takeover
-- cancelled (migration 034).
CREATE TABLE IF NOT EXISTS takeover_refunds (
  ref          TEXT PRIMARY KEY,
  kind         TEXT NOT NULL,
  site_slug    TEXT NOT NULL,
  -- who ran the site when the order was paid, and the wallet it was paid to
  owner_wallet TEXT NOT NULL,
  paid_to      TEXT NOT NULL,
  buyer        TEXT NOT NULL,
  -- micro-USDC, without our share: that part is in refunds_owed
  usdc         INTEGER NOT NULL,
  created_at   INTEGER NOT NULL,
  returned_at  INTEGER,
  returned_signature TEXT
);
CREATE INDEX IF NOT EXISTS takeover_refunds_owner ON takeover_refunds (owner_wallet, returned_at);
-- One transaction closes one debt.
CREATE UNIQUE INDEX IF NOT EXISTS takeover_refunds_sig
  ON takeover_refunds (returned_signature) WHERE returned_signature IS NOT NULL;
CREATE INDEX IF NOT EXISTS bookings_site ON bookings (site_slug, created_at);

-- The hosts a creator's site is allowed to be loaded from, one row each.
--
-- Not a match against sites.domain, which holds a single name. A creator who
-- asked for www and the bare domain needs both to work, and the browser sends
-- whichever one the visitor typed: with one column, the www visitor is
-- refused on a site we agreed to serve at www. Folding "www." away to paper
-- over that is suffix matching wearing a different hat, and suffix matching
-- on an origin is how one domain ends up trusted because another one ends
-- with the same letters.
--
-- `domain` repeats what the host was proved under on purpose. The allowlist
-- joins on slug AND domain, so clearing a proof, changing the domain, or
-- losing it at the weekly re-check stops every host of that domain at once.
-- Without it there would be a second thing to remember to clean up, and the
-- failure of forgetting is a stranger's domain still being an allowed origin.
CREATE TABLE IF NOT EXISTS site_hosts (
  slug TEXT NOT NULL,
  -- The name in sites.domain at the time these hosts were ticked.
  domain TEXT NOT NULL,
  -- Lower case, no port, no trailing dot, already punycode. Exactly the
  -- string an Origin header's host must equal.
  host TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (host)
);

-- The lookup is by host alone, which the primary key already serves. This one
-- is for the other direction: showing or replacing a site's hosts.
CREATE INDEX IF NOT EXISTS idx_site_hosts_slug ON site_hosts (slug, domain);
