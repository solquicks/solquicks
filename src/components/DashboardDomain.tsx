'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  buyDomain, claimDomain, domainForm, myDomains, returnDomain, type Contact, type MyDomain, type Site,
} from '@/lib/dashboard';

// The domains a creator has paid us for, from payment to working. It belongs
// to the account and not to a site, because it can be paid for before the site
// exists. Shows nothing at all when there are none.
//
// What they type here goes to the registrar and is not kept, by us or by this
// page: it is gone from memory as soon as the name is being bought.

const EMPTY: Contact = { firstName: '', lastName: '', companyName: '', email: '', phone: '', address1: '', address2: '', city: '', state: '', zip: '', country: 'US' };
const COUNTRIES = ('AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' ');
const FIELDS: { key: keyof Contact; label: string; auto: string; type?: string; hint?: string; optional?: boolean }[] = [
  { key: 'firstName', label: 'First name', auto: 'given-name' },
  { key: 'lastName', label: 'Last name', auto: 'family-name' },
  { key: 'companyName', label: 'Company', auto: 'organization', optional: true },
  { key: 'email', label: 'Email', auto: 'email', type: 'email' },
  { key: 'phone', label: 'Phone', auto: 'tel', type: 'tel', hint: 'With the country code, like +1 555 010 0199' },
  { key: 'address1', label: 'Address', auto: 'address-line1' },
  { key: 'address2', label: 'Address line 2', auto: 'address-line2', optional: true },
  { key: 'city', label: 'City', auto: 'address-level2' },
  { key: 'state', label: 'State or region', auto: 'address-level1' },
  { key: 'zip', label: 'ZIP or postal code', auto: 'postal-code' },
];
const money = (cents: number) => '$' + (cents / 100).toFixed(2);
const date = (ts: number) => new Date(ts).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

function DetailsForm({ token, d, onDone }: { token: string; d: MyDomain; onDone: () => Promise<void> }) {
  const [c, setC] = useState<Contact>(EMPTY);
  const [names, setNames] = useState<Record<string, string>>({});
  const [ready, setReady] = useState<'asking' | 'yes' | 'extra' | 'no'>('asking');
  const [bad, setBad] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const of = new Intl.DisplayNames(['en'], { type: 'region' });
    setNames(Object.fromEntries(COUNTRIES.map((k) => [k, of.of(k) || k])));
  }, []);
  const ask = useCallback(() => {
    setReady('asking');
    // A name that needs something this form does not ask for is stopped before
    // anybody types their address into it.
    domainForm(token, d.id)
      .then((f) => setReady(Object.keys(f.additional?.properties || {}).length ? 'extra' : 'yes'))
      .catch(() => setReady('no'));
  }, [token, d.id]);
  useEffect(ask, [ask]);

  if (ready === 'asking') return <p className="cd-note">Loading the form…</p>;
  if (ready === 'extra') return <p className="cd-quiet">This ending needs extra details we can&apos;t take here yet. Get in touch and we&apos;ll sort it out with you.</p>;
  if (ready === 'no') {
    return (
      <>
        <p className="cd-err" role="alert">The form didn&apos;t load.</p>
        <button type="button" className="cd-small" onClick={ask}>Try again</button>
      </>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const contact: Partial<Contact> = {};
    for (const [k, v] of Object.entries(c)) if (v.trim()) contact[k as keyof Contact] = v.trim();
    contact.phone = c.phone.replace(/[\s()-]/g, '');
    const missing = FIELDS.find((f) => !f.optional && !contact[f.key]);
    if (missing) { setBad(missing.key); setError('Fill in ' + missing.label.toLowerCase() + '.'); return; }
    if (!/^\+\d[\d.]{6,18}$/.test(contact.phone)) { setBad('phone'); setError('Start the phone number with + and the country code.'); return; }
    setBusy(true); setBad(''); setError('');
    try {
      const r = await buyDomain(token, d.id, contact);
      if (r.domain.problem) { setError(r.domain.problem + '. Check them and try again.'); return; }
      setC(EMPTY);
      await onDone();
    } catch (err) {
      const f = (err as { field?: string }).field || '';
      const label = FIELDS.find((x) => x.key === f)?.label;
      setBad(f);
      setError(label ? 'Check ' + label.toLowerCase() + '.' : (err as Error).message);
      if (!f) await onDone();
    } finally { setBusy(false); }
  };

  return (
    <form className="cd-edit" onSubmit={(e) => void submit(e)} noValidate>
      <p className="cd-quiet">
        The domain is registered to you, so the registrar needs your real details. We send them to Vercel, who
        registers it, and don&apos;t keep them. You&apos;ll get an email to confirm. If you don&apos;t answer it within
        15 days, the domain stops working.
      </p>
      <div className="cd-socials">
        {FIELDS.map((f) => (
          <label key={f.key} className="cd-field">
            <span>{f.label}{f.optional ? ' (optional)' : ''}</span>
            <input name={f.key} type={f.type || 'text'} autoComplete={f.auto} maxLength={200} value={c[f.key]}
              aria-invalid={bad === f.key || undefined} onChange={(e) => setC({ ...c, [f.key]: e.target.value })} />
            {f.hint && <small>{f.hint}</small>}
          </label>
        ))}
        <label className="cd-field">
          <span>Country</span>
          <select name="country" autoComplete="country" value={c.country} onChange={(e) => setC({ ...c, country: e.target.value })}>
            {COUNTRIES.map((k) => <option key={k} value={k}>{names[k] || k}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="cd-err" role="alert">{error}</p>}
      <p className="cd-quiet">You&apos;ve already paid for this. Once it&apos;s registered it can&apos;t be refunded.</p>
      <button type="submit" className="cd-go" disabled={busy}>{busy ? 'Registering…' : 'Register ' + d.name}</button>
    </form>
  );
}

export default function DashboardDomain({ token, sites, onChanged }: { token: string; sites: Site[]; onChanged: () => void }) {
  const [list, setList] = useState<MyDomain[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    // Quiet when it fails: most creators have no domain with us, and a warning
    // about something they never bought would only worry them.
    try { setList((await myDomains(token)).domains || []); } catch { /* shown next time */ }
  }, [token]);
  useEffect(() => { void load(); }, [load]);

  const act = async (id: string, run: () => Promise<unknown>) => {
    setBusy(id); setError('');
    try { await run(); onChanged(); } catch (e) { setError((e as Error).message); }
    await load();
    setBusy('');
  };

  const shown = list.filter((d) => d.state !== 'cancelled');
  if (!shown.length) return null;

  const body = (d: MyDomain) => {
    if (d.state === 'waiting') return <p className="cd-quiet">Paid. We check every name by hand before it&apos;s registered, and then we&apos;ll ask for your details here.</p>;
    if (d.state === 'details') return <DetailsForm token={token} d={d} onDone={load} />;
    if (d.state === 'buying') return <p className="cd-quiet">It&apos;s being registered. This can take a while, and you don&apos;t have to stay on this page.</p>;
    if (d.state === 'returned') return <p className="cd-quiet">It wasn&apos;t registered. Your {money(d.priceCents)} is being sent back to the wallet you paid from.</p>;
    if (d.state === 'refused' || d.state === 'failed') {
      return (
        <>
          <p className="cd-quiet">{d.problem ? 'It wasn’t registered: ' + d.problem + '.' : 'It couldn’t be registered.'} Your plan isn&apos;t affected.{!d.refundable && ' We’re looking into it and will put it right.'}</p>
          {d.refundable && (
            <button type="button" className="cd-small" disabled={busy === d.id} onClick={() => void act(d.id, () => returnDomain(token, d.id))}>
              Send my {money(d.priceCents)} back
            </button>
          )}
        </>
      );
    }
    const site = sites.find((s) => s.slug === d.site);
    const elsewhere = !!site && !!site.domain && site.domain !== d.name;
    return (
      <>
        {d.confirmBy && (
          <p className="cd-warn">
            <b>Confirm your email by {date(d.confirmBy)}.</b> The registrar sent a message to the address you gave.
            Answer it, or the domain stops working. Check your spam folder too.
          </p>
        )}
        <p className="cd-quiet">
          {elsewhere ? `It's yours. ${site.name} uses ${site.domain} at the moment.`
            : !site ? 'It’s yours. It opens your site as soon as you’ve set one up.'
              : d.connected && site.domain === d.name ? <>It&apos;s yours, and it opens {site.name}: <a href={'https://' + d.name} target="_blank" rel="noopener noreferrer">{d.name}</a></>
                : d.connected ? `It's yours, but ${site.name} isn't using it.`
                  : `It's yours. We're connecting it to ${site.name} now, which usually takes under an hour.`}
          {d.expiresAt ? ` It renews on ${date(d.expiresAt)} for ${money(d.renewCents)}.` : ''}
        </p>
        {site && (elsewhere || (d.connected && site.domain !== d.name)) && (
          <button type="button" className="cd-small" disabled={busy === d.id} onClick={() => void act(d.id, () => claimDomain(token, site.slug, d.name))}>
            Use {d.name} for {site.name}
          </button>
        )}
      </>
    );
  };

  return (
    <div className="sw-card cd-card cd-domains">
      <div className="cd-hd"><h3>{shown.length === 1 ? 'Your domain' : 'Your domains'}</h3></div>
      {error && <p className="cd-err" role="alert">{error}</p>}
      {shown.map((d) => <div key={d.id} className="cd-domain"><b>{d.name}</b>{body(d)}</div>)}
    </div>
  );
}
