// Shared by the finance tools: the Worker's answers, number formatting, and the
// CSV the history export writes. Pure functions, so test/finance-lib.test.mjs
// can check them without a browser.

import { POINTS_API } from './config';

export interface StockRow {
  mint: string;
  symbol: string;
  tokenPrice: number;
  stockPrice: number;
  gapBps: number;
  change24h: number | null;
  liquidity: number;
  stale: boolean;
  usualBps: number | null;
  z: number | null;
  unusual: boolean;
  samples: number;
}
export interface StocksAnswer {
  stocks: StockRow[]; marketOpen: boolean; at: number; minSamples: number;
  /** The visitor's country as Cloudflare read it, or null when it could not be read. */
  country?: string | null;
  /** True where xStocks are not sold. Read per request: never from the shared cache. */
  restricted?: boolean;
}
export interface CostSize { usd: number; shares?: number; perShare?: number; premiumBps?: number; impactPct?: number; route?: string[]; error?: string }
export interface CostAnswer { mint: string; symbol: string; stockPrice: number; sizes: CostSize[] }
export interface GapPoint { ts: number; gap: number; open: number }

export interface Holding {
  mint: string; symbol: string; name: string; icon: string | null; verified: boolean;
  amount: number; uiAmount?: number; price: number | null; change24h?: number | null; stock?: boolean; usd: number | null;
}
export interface HoldingsAnswer { wallet: string; tokens: Holding[]; totalUsd: number; more: number }

export interface Change { mint: string; amount: number; symbol: string | null }
export interface HistoryTx {
  signature: string; ts: number; type: string; source: string; description: string;
  feeSol: number; failed: boolean; changes: Change[];
}
export interface HistoryAnswer { wallet: string; transactions: HistoryTx[]; next: string | null }

export interface SafetyCheck {
  level: 'ok' | 'low' | 'medium' | 'high';
  text: string;
  /** A power a regulated issuer is expected to hold. */
  issuer?: boolean;
}
export interface SafetyAnswer {
  mint: string; program: string; decimals: number; supply: string;
  mintAuthority: string | null; freezeAuthority: string | null; extensions: string[]; xstock: boolean;
  token: { symbol: string; name: string; icon: string | null; price: number | null; liquidity: number | null;
    holders: number | null; mcap: number | null; createdAt: string | null; score: string | null } | null;
  checks: SafetyCheck[];
  summary: 'standard' | 'minor' | 'caution' | 'high' | 'issuer';
  /** Why the issuer holds its powers, when summary is 'issuer'. */
  issuerKind?: 'xstock' | 'stablecoin' | null;
}

export interface YieldPool { protocol: string; asset: string; mint: string; apy: number; tvlUsd: number; url: string }

export interface RevenueTotal { label: string; allTime: number; count: number; last7: number; range: number }
export interface RevenueAnswer {
  days: number;
  totals: Record<string, RevenueTotal>;
  series: Array<Record<string, number | string>>;
  bySite: { site: string; usd: number }[];
  referralPayouts: number;
  notTracked: string[];
}

/** GET from the Worker; the error message it sent, or a plain one, on failure. */
export async function getJson<T>(path: string, token?: string | null): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(POINTS_API + path, { headers });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error((body && body.error) || 'Something went wrong — try again in a moment.');
  return body as T;
}

export const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function usd(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function compactUsd(n: number): string {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'K';
  return '$' + Math.round(n);
}

/** Basis points as a signed percentage: 12.5 → "+0.13%". */
export function bpsText(bps: number): string {
  const pct = bps / 100;
  return (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct).toFixed(2) + '%';
}

export function pctText(pct: number | null | undefined): string {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return '—';
  return (pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct).toFixed(2) + '%';
}

export function amountText(n: number): string {
  const abs = Math.abs(n);
  const digits = abs >= 1000 ? 2 : abs >= 1 ? 4 : 6;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

export function shortAddr(a: string): string {
  return a.slice(0, 4) + '…' + a.slice(-4);
}

// ── CSV ─────────────────────────────────────────────────────────────────────
function cell(v: string | number): string {
  const s = String(v);
  // a leading = + - @ makes spreadsheets run the cell as a formula
  const safe = /^[=+\-@\t\r]/.test(s) && !/^-?\d/.test(s) ? "'" + s : s;
  return /[",\n\r]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
}

export const CSV_HEADER = ['Date (UTC)', 'Signature', 'Type', 'Source', 'Token', 'Mint', 'Amount', 'Fee (SOL)', 'Failed', 'Description'];

/**
 * One row per token that moved, so a spreadsheet can sum a column. A
 * transaction that moved nothing (a failed one, an approval) still gets a row
 * for its fee.
 */
export function historyCsv(txs: HistoryTx[]): string {
  const lines = [CSV_HEADER.map(cell).join(',')];
  for (const tx of txs) {
    const date = new Date(tx.ts).toISOString().replace('T', ' ').slice(0, 19);
    const legs = tx.changes.length ? tx.changes : [null];
    legs.forEach((c, i) => {
      lines.push([
        date, tx.signature, tx.type, tx.source,
        c ? c.symbol || '' : '', c ? c.mint : '', c ? String(c.amount) : '',
        // the fee belongs to the transaction, so it is written once
        i === 0 ? String(tx.feeSol) : '', tx.failed ? 'yes' : '', tx.description,
      ].map(cell).join(','));
    });
  }
  return lines.join('\n') + '\n';
}

export function downloadText(name: string, text: string, type = 'text/csv'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** SVG path for a small line chart: points scaled into w×h, zero line included in the range. */
export function sparkPath(values: number[], w: number, h: number): { d: string; zeroY: number | null } {
  if (values.length < 2) return { d: '', zeroY: null };
  const lo = Math.min(0, ...values), hi = Math.max(0, ...values);
  const span = hi - lo || 1;
  const y = (v: number) => h - ((v - lo) / span) * h;
  const d = values.map((v, i) => (i ? 'L' : 'M') + ((i / (values.length - 1)) * w).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  return { d, zeroY: lo < 0 && hi > 0 ? y(0) : null };
}

export const SOL_MINT = 'So11111111111111111111111111111111111111112';
/** USDC, USDT and PYUSD. */
export const DOLLARS = new Set([
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
  '2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo',
]);
