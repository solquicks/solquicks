'use client';

import { useRef, useState } from 'react';
import { brandShades, contrast, headingFont, onAccent } from '@/lib/brand';
import { kitFromFile, kitProblem, type Kit, type KitNotes } from '@/lib/brandkit';

/**
 * Build a brand kit from the creator's own picture, and show what it would
 * do to their site before anything is saved.
 *
 * Nothing here writes. It hands a kit back to whoever opened it, and that
 * panel's existing save is still the only thing that changes a live site —
 * which is what §4.1b means by preview only.
 */

const FONT_LABEL: Record<string, string> = {
  baloo: 'Baloo 2', nunito: 'Nunito', inter: 'Inter', space: 'Space Grotesk',
  dm: 'DM Sans', fraunces: 'Fraunces', jet: 'JetBrains Mono',
};

/** The same words the boxes below use. A creator did not ask what "ink" is. */
const ROLE_LABEL: [keyof Pick<Kit, 'bg' | 'card' | 'ink' | 'accent'>, string][] = [
  ['bg', 'Background'], ['card', 'Cards'], ['ink', 'Text'], ['accent', 'Buttons'],
];

/** Anything bigger is a photograph nobody meant to upload as a logo. */
const MAX_BYTES = 12 * 1024 * 1024;

type Props = { onUse: (kit: Kit) => void };

export function BrandKitBuilder({ onUse }: Props) {
  const [kit, setKit] = useState<Kit | null>(null);
  const [notes, setNotes] = useState<KitNotes | null>(null);
  const [picture, setPicture] = useState<string>('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const read = async (chosen: File | undefined) => {
    if (!chosen) return;
    setError('');
    if (!chosen.type.startsWith('image/')) { setError('That is not a picture.'); return; }
    if (chosen.size > MAX_BYTES) { setError('That picture is very large — try one under 12MB.'); return; }
    setBusy(true);
    try {
      const { kit: made, notes: why } = await kitFromFile(chosen);
      const wrong = kitProblem(made);
      if (wrong) { setError('We could not get a usable kit out of that picture: ' + wrong); setBusy(false); return; }
      setKit(made);
      setNotes(why);
      setPicture((was) => {
        // Each createObjectURL pins the file in memory until it is revoked,
        // and somebody trying six pictures would pin all six.
        if (was) URL.revokeObjectURL(was);
        return URL.createObjectURL(chosen);
      });
    } catch {
      setError('We could not read that picture.');
    }
    setBusy(false);
  };

  return (
    <div className="bk2">
      <p className="cd-quiet">
        Upload your picture and we will work out a kit from it — the colours, a heading
        typeface, and whether it is pixel art. It happens on your own device; the picture is
        not uploaded anywhere. <strong>Nothing changes on your site until you save.</strong>
      </p>

      <input
        ref={file} type="file" accept="image/*" className="bk2-file"
        onChange={(e) => void read(e.target.files?.[0])}
      />
      <button type="button" className="cd-small" disabled={busy} onClick={() => file.current?.click()}>
        {busy ? 'Reading your picture…' : kit ? 'Try a different picture' : 'Choose a picture'}
      </button>

      {error && <p className="bk2-bad">{error}</p>}

      {kit && notes && (
        <>
          <div className="bk2-head">
            {picture && <img className="bk2-pic" src={picture} alt="" />}
            <div>
              <div className="bk2-swatches">
                {ROLE_LABEL.map(([role, label]) => (
                  <span key={role} className="bk2-sw" title={kit[role]}>
                    <i style={{ background: kit[role] }} />
                    {label}
                  </span>
                ))}
              </div>
              <p className="bk2-why">
                <strong style={{ fontFamily: headingFont(kit.font) || undefined }}>
                  {FONT_LABEL[kit.font]}
                </strong> — {notes.fontWhy}.
                {kit.pixel && ' Treated as pixel art, so its edges stay sharp.'}
              </p>
              {(notes.inkMoved || notes.surfaceMoved || notes.accentMoved) && (
                <p className="bk2-why bk2-moved">
                  {notes.surfaceMoved
                    ? 'Your picture’s own colours were too close together to read text on, so they have been moved apart.'
                    : notes.inkMoved
                      // Which way it went depends on the kit: saying "darkened"
                      // on a dark site describes the opposite of what happened.
                      ? 'The text colour was ' + (isDark(kit) ? 'lightened' : 'darkened') +
                        ' from your picture so it stays readable.'
                      : 'The button colour was shifted a little so buttons stand out.'}
                </p>
              )}
            </div>
          </div>

          <p className="bk2-label">How your pages would look</p>
          <div className="bk2-previews">
            <Preview kit={kit} title="Home"><HomeMock kit={kit} /></Preview>
            <Preview kit={kit} title="Book"><BookMock kit={kit} /></Preview>
            <Preview kit={kit} title="Swap"><SwapMock kit={kit} /></Preview>
          </div>

          <p className="bk2-note">
            Warnings, payment and wallet panels keep our colours on every site, so nobody
            can restyle what a visitor is agreeing to. This is how one looks on yours:
          </p>
          <div className="bk2-house">Check the address before you sign anything.</div>

          <button type="button" className="cd-small bk2-use" onClick={() => onUse(kit)}>
            Put these in the boxes below
          </button>
        </>
      )}
    </div>
  );
}

/**
 * One little screen in the creator's colours.
 *
 * The variables go on this box, never on the document, so the dashboard the
 * creator is standing in keeps its own appearance while they look. They come
 * from `brandShades()` — the same function the live site uses — so a preview
 * cannot show a readable page that then ships unreadable.
 */
function Preview({ kit, title, children }: { kit: Kit; title: string; children: React.ReactNode }) {
  const vars = brandShades(kit) as Record<string, string>;
  // Headings only, through the same variable the live site uses. Putting the
  // typeface on every word made the preview show a page the creator would
  // never get: on their real site the body text keeps the house face.
  const head = headingFont(kit.font);
  const style = { ...vars, background: kit.bg, color: kit.ink } as React.CSSProperties;
  if (head) (style as Record<string, string>)['--font-head'] = head;
  return (
    <figure className="bk2-frame">
      <figcaption>{title}</figcaption>
      <div className="bk2-screen" style={style}>
        {children}
      </div>
    </figure>
  );
}

/** A dark kit is one whose page is darker than its text. */
const isDark = (kit: Kit): boolean => contrast(kit.ink, '#ffffff') < contrast(kit.ink, '#000000');

const button = (kit: Kit): React.CSSProperties =>
  ({ background: kit.accent, color: onAccent(kit.accent) });

function HomeMock({ kit }: { kit: Kit }) {
  return (
    <>
      <div className="bk2-bar" style={{ background: kit.card }}>
        <i className="bk2-dot" style={{ background: kit.accent }} />
        <b>your name</b>
      </div>
      <div className="bk2-card" style={{ background: kit.card }}>
        <b>What I do</b>
        <span className="bk2-line" />
        <span className="bk2-line short" />
      </div>
      <div className="bk2-row">
        <div className="bk2-tile" style={{ background: kit.card }}>Book</div>
        <div className="bk2-tile" style={{ background: kit.card }}>Shop</div>
      </div>
      <div className="bk2-btn" style={button(kit)}>Get in touch</div>
    </>
  );
}

function BookMock({ kit }: { kit: Kit }) {
  return (
    <>
      <div className="bk2-card" style={{ background: kit.card }}>
        <b>A call with me</b>
        <span className="bk2-line short" />
      </div>
      <div className="bk2-row">
        <div className="bk2-slot" style={{ background: kit.card }}>10:00</div>
        <div className="bk2-slot" style={{ background: kit.card }}>14:30</div>
      </div>
      <div className="bk2-btn" style={button(kit)}>Book — $120</div>
    </>
  );
}

function SwapMock({ kit }: { kit: Kit }) {
  return (
    <>
      <div className="bk2-card" style={{ background: kit.card }}>
        <span className="bk2-pair"><b>SOL</b><em>1.00</em></span>
      </div>
      <div className="bk2-card" style={{ background: kit.card }}>
        <span className="bk2-pair"><b>USDC</b><em>182.40</em></span>
      </div>
      <div className="bk2-btn" style={button(kit)}>Swap</div>
    </>
  );
}
