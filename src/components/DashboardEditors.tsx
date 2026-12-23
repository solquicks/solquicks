'use client';

import { useEffect, useState } from 'react';
import {
  DAY_NAMES, editSite, myProducts, myServices, removeProduct, removeService,
  saveHours, saveProduct, saveService, siteOptions,
  type Brand, type Feature, type Font, type Hours, type Product, type Service, type Site,
} from '@/lib/dashboard';

// The forms behind each row of "Edit my site".
//
// One file, because they are the same shape six times over: open, change one
// thing, save, and tell the page to re-read. Each saves through the endpoint
// that already existed for it, and each shows the Worker's own words when it
// refuses -- those are written for the person reading them, and a second set
// of messages here would be a second set to keep true.

export interface EditorProps {
  token: string;
  site: Site;
  /** Re-read everything, so the row behind the form shows what was just saved. */
  onSaved: () => void;
  onClose: () => void;
}

function Shell({ title, children, onClose, error, busy, onSave, saveLabel }: {
  title: string; children: React.ReactNode; onClose: () => void;
  error: string; busy: boolean; onSave?: () => void; saveLabel?: string;
}) {
  return (
    <div className="cd-edit">
      <div className="cd-edit-hd">
        <b>{title}</b>
        <button type="button" className="cd-x" onClick={onClose} aria-label="Close">Done</button>
      </div>
      {children}
      {error && <p className="cd-err">{error}</p>}
      {onSave && (
        <button type="button" className="cd-go" disabled={busy} onClick={onSave}>
          {busy ? 'Saving…' : (saveLabel || 'Save')}
        </button>
      )}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="cd-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

/** Who the site says it is: the part a visitor reads before anything else. */
export function IdentityEditor({ token, site, onSaved, onClose }: EditorProps) {
  const [name, setName] = useState(site.name);
  const [handle, setHandle] = useState(site.handle || '');
  const [tagline, setTagline] = useState(site.tagline || '');
  const [avatar, setAvatar] = useState(site.avatar || '');
  const [socials, setSocials] = useState<Record<string, string>>(
    Object.fromEntries((site.socials || []).map((s) => [s.id, s.value]))
  );
  const [opts, setOpts] = useState<{ id: string; name: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { siteOptions().then((o) => setOpts(o.socials)).catch(() => setOpts([])); }, []);

  const save = async () => {
    setBusy(true); setError('');
    try {
      await editSite(token, {
        slug: site.slug, name, handle, tagline, avatar,
        // Only the ones actually filled in: an empty box means "not on my
        // site", not "a link to nowhere".
        socials: Object.entries(socials)
          .filter(([, v]) => v.trim())
          .map(([id, value]) => ({ id, value: value.trim() })),
      });
      onSaved();
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <Shell title="Name and links" onClose={onClose} error={error} busy={busy} onSave={() => void save()}>
      <Field label="Site name"><input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Handle" hint="Shown under your picture, like @yourname">
        <input value={handle} maxLength={40} onChange={(e) => setHandle(e.target.value)} />
      </Field>
      <Field label="One line about you">
        <input value={tagline} maxLength={300} onChange={(e) => setTagline(e.target.value)} />
      </Field>
      <Field label="Picture" hint="A https:// link to an image.">
        <input value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://…" />
      </Field>
      <div className="cd-socials">
        {opts.map((s) => (
          <Field key={s.id} label={s.name}>
            <input
              value={socials[s.id] || ''}
              onChange={(e) => setSocials({ ...socials, [s.id]: e.target.value })}
            />
          </Field>
        ))}
      </div>
    </Shell>
  );
}

const MODES: { id: Service['mode']; name: string; note: string }[] = [
  { id: 'slot', name: 'A time with you', note: 'Picked from your opening hours' },
  { id: 'async', name: 'Send it over', note: 'No time to pick — they send work and you return it' },
  { id: 'enquiry', name: 'Ask first', note: 'No price shown and nothing taken; they write to you' },
];

export function ServicesEditor({ token, site, onSaved, onClose }: EditorProps) {
  const [list, setList] = useState<Service[] | null>(null);
  const [draft, setDraft] = useState<Partial<Service> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const reload = () => myServices(token, site.slug).then((r) => setList(r.services)).catch((e) => setError(e.message));
  useEffect(() => { void reload(); }, [token, site.slug]);

  const save = async () => {
    if (!draft) return;
    setBusy(true); setError('');
    try {
      await saveService(token, {
        site: site.slug, ref: draft.id, name: draft.name, mode: draft.mode,
        minutes: draft.minutes, price: draft.price, blurb: draft.blurb,
        active: draft.active !== false,
      });
      setDraft(null); await reload(); onSaved();
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  // "Hide", not "Delete": the endpoint retires a service rather than dropping
  // the row, which is right -- somebody may have already booked it, and the
  // booking has to keep knowing what it was for. The button says what it does.
  const hide = async (ref: string) => {
    setError('');
    try { await removeService(token, site.slug, ref); await reload(); onSaved(); }
    catch (e) { setError((e as Error).message); }
  };
  const show = async (s2: Service) => {
    setError('');
    try {
      await saveService(token, {
        site: site.slug, ref: s2.id, name: s2.name, mode: s2.mode,
        minutes: s2.minutes, price: s2.price, blurb: s2.blurb, active: true,
      });
      await reload(); onSaved();
    } catch (e) { setError((e as Error).message); }
  };

  return (
    <Shell title="Services and prices" onClose={onClose} error={error} busy={busy}>
      <p className="cd-quiet">
        Hiding one takes it off your Book page. It is kept rather than deleted, because somebody
        may already have booked it and their booking has to keep knowing what it was for.
      </p>
      {list === null && <p className="cd-quiet">Loading…</p>}
      {list?.length === 0 && <p className="cd-quiet">Nothing on sale yet. Your Book page is empty until you add one.</p>}
      {list?.map((s) => (
        <div key={s.id} className="cd-item">
          <div className="cd-t">
            <b>{s.name}</b>
            <span>
              {MODES.find((m) => m.id === s.mode)?.name}
              {s.mode === 'slot' ? ' · ' + s.minutes + ' min' : ''}
              {s.mode === 'enquiry' ? '' : ' · $' + s.price}
              {s.active ? '' : ' · hidden'}
            </span>
          </div>
          <div className="cd-item-acts">
            <button type="button" className="cd-small" onClick={() => setDraft(s)}>Edit</button>
            {s.active
              ? <button type="button" className="cd-small cd-danger" onClick={() => void hide(s.id)}>Hide</button>
              : <button type="button" className="cd-small" onClick={() => void show(s)}>Put back</button>}
          </div>
        </div>
      ))}

      {!draft && (
        <button type="button" className="cd-go" onClick={() => setDraft({ mode: 'slot', minutes: 60, active: true })}>
          Add a service
        </button>
      )}

      {draft && (
        <div className="cd-draft">
          <Field label="Short name" hint="Used in the link to it. Letters and dashes.">
            <input
              value={draft.id || ''} disabled={!!list?.some((s) => s.id === draft.id)}
              onChange={(e) => setDraft({ ...draft, id: e.target.value })}
            />
          </Field>
          <Field label="What it is called"><input value={draft.name || ''} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
          <Field label="How it works">
            <select value={draft.mode} onChange={(e) => setDraft({ ...draft, mode: e.target.value as Service['mode'] })}>
              {MODES.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.note}</option>)}
            </select>
          </Field>
          {draft.mode === 'slot' && (
            <Field label="How long, in minutes">
              <input type="number" value={draft.minutes ?? 60} onChange={(e) => setDraft({ ...draft, minutes: Number(e.target.value) })} />
            </Field>
          )}
          {draft.mode !== 'enquiry' && (
            <Field label="Price in dollars">
              <input type="number" value={draft.price ?? 0} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
            </Field>
          )}
          <Field label="A line about it"><input value={draft.blurb || ''} onChange={(e) => setDraft({ ...draft, blurb: e.target.value })} /></Field>
          <label className="cd-check">
            <input type="checkbox" checked={draft.active !== false} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
            <span>On sale</span>
          </label>
          {error && <p className="cd-err">{error}</p>}
          <div className="cd-item-acts">
            <button type="button" className="cd-go" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" className="cd-small" onClick={() => { setDraft(null); setError(''); }}>Cancel</button>
          </div>
        </div>
      )}
    </Shell>
  );
}

export function MerchEditor({ token, site, onSaved, onClose }: EditorProps) {
  const [list, setList] = useState<Product[] | null>(null);
  const [draft, setDraft] = useState<Partial<Product> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const reload = () => myProducts(token, site.slug).then((r) => setList(r.products)).catch((e) => setError(e.message));
  useEffect(() => { void reload(); }, [token, site.slug]);

  const save = async () => {
    if (!draft) return;
    setBusy(true); setError('');
    try {
      await saveProduct(token, {
        site: site.slug, ref: draft.ref, name: draft.name, price: draft.priceUsdc,
        url: draft.url || '', image: draft.image || '',
        quantity: draft.quantity === null || draft.quantity === undefined ? '' : draft.quantity,
        active: draft.active !== false,
      });
      setDraft(null); await reload(); onSaved();
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  const hide = async (ref: string) => {
    setError('');
    try { await removeProduct(token, site.slug, ref); await reload(); onSaved(); }
    catch (e) { setError((e as Error).message); }
  };
  const show = async (pr: Product) => {
    setError('');
    try {
      await saveProduct(token, {
        site: site.slug, ref: pr.ref, name: pr.name, price: pr.priceUsdc,
        url: pr.url || '', image: pr.image || '',
        quantity: pr.quantity === null ? '' : pr.quantity, active: true,
      });
      await reload(); onSaved();
    } catch (e) { setError((e as Error).message); }
  };

  return (
    <Shell title="Merch" onClose={onClose} error={error} busy={busy}>
      <p className="cd-quiet">
        Each one links out to your own shop for now. Taking the payment here is being built.
      </p>
      {list === null && <p className="cd-quiet">Loading…</p>}
      {list?.length === 0 && <p className="cd-quiet">Nothing listed yet.</p>}
      {list?.map((pr) => (
        <div key={pr.ref} className="cd-item">
          <div className="cd-t">
            <b>{pr.name}</b>
            <span>
              ${pr.priceUsdc}
              {pr.quantity === null ? ' · no limit' : ' · ' + pr.quantity + ' left'}
              {pr.active ? '' : ' · hidden'}
            </span>
          </div>
          <div className="cd-item-acts">
            <button type="button" className="cd-small" onClick={() => setDraft(pr)}>Edit</button>
            {pr.active
              ? <button type="button" className="cd-small cd-danger" onClick={() => void hide(pr.ref)}>Hide</button>
              : <button type="button" className="cd-small" onClick={() => void show(pr)}>Put back</button>}
          </div>
        </div>
      ))}

      {!draft && (
        <button type="button" className="cd-go" onClick={() => setDraft({ active: true, quantity: null })}>
          Add a product
        </button>
      )}

      {draft && (
        <div className="cd-draft">
          <Field label="Short name" hint="Used in the link to it.">
            <input value={draft.ref || ''} disabled={!!list?.some((pr) => pr.ref === draft.ref)}
              onChange={(e) => setDraft({ ...draft, ref: e.target.value })} />
          </Field>
          <Field label="What it is called"><input value={draft.name || ''} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
          <Field label="Price in USDC">
            <input type="number" value={draft.priceUsdc ?? 0} onChange={(e) => setDraft({ ...draft, priceUsdc: Number(e.target.value) })} />
          </Field>
          <Field label="Where it is bought" hint="A link to your shop.">
            <input value={draft.url || ''} onChange={(e) => setDraft({ ...draft, url: e.target.value })} placeholder="https://…" />
          </Field>
          <Field label="Picture"><input value={draft.image || ''} onChange={(e) => setDraft({ ...draft, image: e.target.value })} placeholder="https://…" /></Field>
          <Field label="How many you have" hint="Leave empty if there is no limit.">
            <input type="number" value={draft.quantity ?? ''}
              onChange={(e) => setDraft({ ...draft, quantity: e.target.value === '' ? null : Number(e.target.value) })} />
          </Field>
          <label className="cd-check">
            <input type="checkbox" checked={draft.active !== false} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
            <span>On sale</span>
          </label>
          {error && <p className="cd-err">{error}</p>}
          <div className="cd-item-acts">
            <button type="button" className="cd-go" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" className="cd-small" onClick={() => { setDraft(null); setError(''); }}>Cancel</button>
          </div>
        </div>
      )}
    </Shell>
  );
}

const ZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Europe/London', 'Europe/Berlin', 'Europe/Lisbon', 'Asia/Dubai', 'Asia/Singapore',
  'Asia/Tokyo', 'Australia/Sydney', 'UTC',
];

export function HoursEditor({ token, site, onSaved, onClose }: EditorProps) {
  const h: Hours = site.hours || { tz: 'America/New_York', open: 9, close: 18, days: [1, 2, 3, 4, 5] };
  const [tz, setTz] = useState(h.tz);
  const [open, setOpen] = useState(h.open);
  const [close, setClose] = useState(h.close);
  const [days, setDays] = useState<number[]>(h.days);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const toggle = (d: number) =>
    setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort());

  const save = async () => {
    setBusy(true); setError('');
    try { await saveHours(token, { site: site.slug, tz, open, close, days }); onSaved(); onClose(); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <Shell title="Opening hours" onClose={onClose} error={error} busy={busy} onSave={() => void save()}>
      <p className="cd-quiet">
        When a time with you can be booked. Nothing timed offers any times until this is set.
      </p>
      <div className="cd-days" role="group" aria-label="Days">
        {DAY_NAMES.map((d, i) => (
          <button key={d} type="button" className={days.includes(i) ? 'on' : ''} onClick={() => toggle(i)}>{d}</button>
        ))}
      </div>
      <div className="cd-two">
        <Field label="From">
          <select value={open} onChange={(e) => setOpen(Number(e.target.value))}>
            {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>)}
          </select>
        </Field>
        <Field label="Until">
          <select value={close} onChange={(e) => setClose(Number(e.target.value))}>
            {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>)}
          </select>
        </Field>
      </div>
      <Field label="Your time zone" hint="Times are shown to visitors in their own.">
        <select value={tz} onChange={(e) => setTz(e.target.value)}>
          {ZONES.concat(ZONES.includes(tz) ? [] : [tz]).map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
      </Field>
    </Shell>
  );
}

const HOUSE: Brand = { bg: '#d9e4eb', card: '#ffffff', ink: '#2e2440', accent: '#f0821e', font: 'baloo', pixel: false };
const ROLES: { k: keyof Brand; label: string; hint: string }[] = [
  { k: 'bg', label: 'Background', hint: 'Behind everything' },
  { k: 'card', label: 'Cards', hint: 'The panels on top of it' },
  { k: 'ink', label: 'Text and outlines', hint: 'Needs to be readable on both' },
  { k: 'accent', label: 'Buttons', hint: 'The colour that does the asking' },
];

export function BrandEditor({ token, site, onSaved, onClose }: EditorProps) {
  const start = site.brand || HOUSE;
  const [b, setB] = useState<Brand>(start);
  const [fonts, setFonts] = useState<Font[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { siteOptions().then((o) => setFonts(o.fonts)).catch(() => setFonts([])); }, []);

  const save = async (brand: Brand | null) => {
    setBusy(true); setError('');
    try { await editSite(token, { slug: site.slug, brand }); onSaved(); onClose(); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <Shell title="Colours and typeface" onClose={onClose} error={error} busy={busy}
      onSave={() => void save(b)} saveLabel="Use these colours">
      <p className="cd-quiet">
        Four colours and a typeface. The rest of the site is worked out from them, so it stays
        readable whatever you pick — and we refuse a pair nobody could read.
      </p>
      {ROLES.map((r) => (
        <Field key={r.k} label={r.label} hint={r.hint}>
          <div className="cd-colour">
            <input type="color" value={String(b[r.k])} onChange={(e) => setB({ ...b, [r.k]: e.target.value })} />
            <input value={String(b[r.k])} onChange={(e) => setB({ ...b, [r.k]: e.target.value })} />
          </div>
        </Field>
      ))}
      <Field label="Headings">
        <select value={b.font} onChange={(e) => setB({ ...b, font: e.target.value })}>
          {fonts.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      </Field>
      <label className="cd-check">
        <input type="checkbox" checked={b.pixel} onChange={(e) => setB({ ...b, pixel: e.target.checked })} />
        <span>My picture is pixel art — keep its edges sharp</span>
      </label>
      {site.brand && (
        <button type="button" className="cd-small" disabled={busy} onClick={() => void save(null)}>
          Go back to the house colours
        </button>
      )}
    </Shell>
  );
}

export function PagesEditor({ token, site, onSaved, onClose }: EditorProps) {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [top, setTop] = useState<string[]>(site.topTabs || []);
  const [more, setMore] = useState<string[]>(site.moreTabs || []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    siteOptions().then((o) => setFeatures(o.features.filter((f) => f.live))).catch(() => setFeatures([]));
  }, []);

  // Three states per page, and only three, because that is what the Worker
  // stores: in the bar, in the menu, or not on the site at all.
  const place = (id: string): 'top' | 'more' | 'off' =>
    top.includes(id) ? 'top' : more.includes(id) ? 'more' : 'off';
  const put = (id: string, where: 'top' | 'more' | 'off') => {
    const t = top.filter((x) => x !== id);
    const m = more.filter((x) => x !== id);
    if (where === 'top') t.push(id);
    if (where === 'more') m.push(id);
    setTop(t); setMore(m);
  };

  const save = async () => {
    setBusy(true); setError('');
    try { await editSite(token, { slug: site.slug, topTabs: top, moreTabs: more }); onSaved(); onClose(); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <Shell title="Pages in the menu" onClose={onClose} error={error} busy={busy} onSave={() => void save()}>
      <p className="cd-quiet">
        Exactly three go in the bar at the top; the rest sit under the menu. Turning a page off
        takes it off your site. <b>{top.length} of 3</b> chosen for the bar.
      </p>
      {features.map((f) => (
        <div key={f.id} className="cd-item">
          <div className="cd-t">
            <b>{f.name}</b>
            <span>{f.blurb}</span>
          </div>
          <div className="cd-pick" role="group" aria-label={f.name}>
            {(['top', 'more', 'off'] as const).map((w) => (
              <button key={w} type="button" className={place(f.id) === w ? 'on' : ''} onClick={() => put(f.id, w)}>
                {w === 'top' ? 'Bar' : w === 'more' ? 'Menu' : 'Off'}
              </button>
            ))}
          </div>
        </div>
      ))}
    </Shell>
  );
}
