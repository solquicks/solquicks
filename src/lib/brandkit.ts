import { contrast } from './brand';

/**
 * A brand kit worked out from a creator's own picture.
 *
 * All of it happens in the browser on a canvas, the same place the avatar is
 * already shrunk. No service, no key, nothing leaves the page until they save.
 *
 * The one rule that shapes everything here: `brandProblem()` in the Worker
 * demands 7:1 for text on the page AND on a card, and most real pictures do
 * not contain four colours that manage it. So the surfaces and the accent come
 * out of the picture, and the text colour is *seeded* from the picture and
 * then moved until it reads. A generator that took four colours straight from
 * the image would either fail the check or need the check loosened, and §4.1b
 * rules the second one out: the kits have to pass the rules that already
 * exist, not get new rules written for them.
 */

export type KitFont = 'baloo' | 'nunito' | 'inter' | 'space' | 'dm' | 'fraunces' | 'jet';

export type Kit = {
  bg: string;
  card: string;
  ink: string;
  accent: string;
  font: KitFont;
  pixel: boolean;
};

/** What the kit was built from, so the creator is told rather than surprised. */
export type KitNotes = {
  /** The colours found in the picture, biggest area first. */
  found: string[];
  /** Why that typeface. */
  fontWhy: string;
  /** Set when the text colour had to be moved to stay readable. */
  inkMoved: boolean;
  /** Set when the surfaces had to be lightened or darkened to stay readable. */
  surfaceMoved: boolean;
  /** Set when the accent had to be shifted so buttons are visible. */
  accentMoved: boolean;
};

export type KitResult = { kit: Kit; notes: KitNotes };

/** The Worker's floor for text, not the usual 4.5. Keep in step with brandProblem(). */
const TEXT_MIN = 7;

/** Sampling size. Big enough for the colours, small enough to be instant. */
const SAMPLE = 128;

type Swatch = { hex: string; r: number; g: number; b: number; share: number; chroma: number; light: number };

const clamp255 = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));

const toHex = (r: number, g: number, b: number): string =>
  '#' + [r, g, b].map((v) => clamp255(v).toString(16).padStart(2, '0')).join('');

const parse = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** `share` of b mixed into a. */
function mix(a: string, b: string, share: number): string {
  const x = parse(a);
  const y = parse(b);
  return toHex(x[0] + (y[0] - x[0]) * share, x[1] + (y[1] - x[1]) * share, x[2] + (y[2] - x[2]) * share);
}

/** Rough perceived lightness, 0..1. Good enough to sort surfaces by. */
const lightOf = (r: number, g: number, b: number): number => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

/** How colourful, 0..1. Grey is 0. */
const chromaOf = (r: number, g: number, b: number): number => (Math.max(r, g, b) - Math.min(r, g, b)) / 255;

/**
 * The picture's colours, grouped and counted.
 *
 * Buckets are 4 bits a channel. Finer than that and a photograph scatters into
 * hundreds of near-identical entries with no majority; coarser and two colours
 * a person would call different land in one bucket.
 */
function swatches(data: Uint8ClampedArray): Swatch[] {
  const buckets = new Map<number, { r: number; g: number; b: number; n: number }>();
  let counted = 0;
  for (let i = 0; i < data.length; i += 4) {
    // A transparent pfp is common and its empty corners are not a colour.
    if (data[i + 3] < 128) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const got = buckets.get(key);
    if (got) { got.r += r; got.g += g; got.b += b; got.n += 1; }
    else buckets.set(key, { r, g, b, n: 1 });
    counted += 1;
  }
  if (!counted) return [];
  const out: Swatch[] = [];
  for (const v of buckets.values()) {
    const r = v.r / v.n;
    const g = v.g / v.n;
    const b = v.b / v.n;
    out.push({
      hex: toHex(r, g, b), r, g, b,
      share: v.n / counted,
      chroma: chromaOf(r, g, b),
      light: lightOf(r, g, b),
    });
  }
  return out.sort((a, b) => b.share - a.share);
}

/**
 * Is this pixel art?
 *
 * Asked properly rather than guessed from the colour count: real pixel art is
 * built from blocks, so if the picture can be divided into k×k squares that
 * are each one flat colour, it was drawn at 1/k of the size it is being shown
 * at. A photograph or a vector drawing fails that at every k.
 */
function looksPixelled(data: Uint8ClampedArray, w: number, h: number): boolean {
  const at = (x: number, y: number): number => (y * w + x) * 4;
  const diff = (i: number, j: number): number =>
    (Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) + Math.abs(data[i + 2] - data[j + 2])) / 3;

  // Asking only "are the blocks flat?" is not a test: a smooth gradient has
  // nearly identical neighbours everywhere, so it passes at every stride, and
  // a single flat colour passes trivially. What actually distinguishes pixel
  // art is the contradiction between the two measurements -- nothing changes
  // inside a block, and a lot changes the moment you step over its edge.
  for (let k = 2; k <= 16; k++) {
    if (w % k || h % k || w / k < 4 || h / k < 4) continue;
    let within = 0;
    let withinN = 0;
    let edge = 0;
    let edgeN = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 1; x < w; x++) {
        const d = diff(at(x, y), at(x - 1, y));
        if (x % k === 0) { edge += d; edgeN += 1; } else { within += d; withinN += 1; }
      }
    }
    if (!withinN || !edgeN) continue;
    const insideBlocks = within / withinN;
    const acrossEdges = edge / edgeN;
    // The absolute floor is what rules out a flat or near-flat picture, where
    // both numbers are around zero and the ratio means nothing.
    if (acrossEdges >= 12 && acrossEdges > insideBlocks * 8) return true;
  }
  return false;
}

/** Hue and saturation kept, lightness free to move. */
function toHsl(hex: string): [number, number, number] {
  const [r, g, b] = parse(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = (max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
  return [h, s, l];
}

function fromHsl(h: number, s: number, l: number): string {
  if (!s) return toHex(l * 255, l * 255, l * 255);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const ch = (t: number): number => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return toHex(ch(h + 1 / 3) * 255, ch(h) * 255, ch(h - 1 / 3) * 255);
}

/**
 * The colour that does the asking: the most colourful thing with real area.
 *
 * Strongly coloured candidates are considered first and the weak ones only if
 * there are none, because a desaturated near-grey can beat a vivid colour on
 * area alone and then the buttons are the same colour as the panel they sit on.
 */
function pickAccent(list: Swatch[]): string {
  const inRange = (min: number): Swatch[] =>
    list.filter((s) => s.chroma >= min && s.light > 0.12 && s.light < 0.92);
  const pool = inRange(0.25).length ? inRange(0.25) : inRange(0.12).length ? inRange(0.12) : list;
  if (!pool.length) return '#f0821e';
  // Area alone picks the background; chroma alone picks a stray bright pixel.
  // The square root keeps a small vivid logo colour in the running against a
  // large flat wash, which is usually what a person would point at.
  const best = pool.reduce((a, s) => (s.chroma * Math.sqrt(s.share) > a.chroma * Math.sqrt(a.share) ? s : a));
  return best.hex;
}

/**
 * A button has to be visible against both surfaces it can sit on.
 *
 * 1.6, calibrated against the house palette rather than guessed: solquicks.com
 * puts its orange on its pale blue at about 1.7:1 and reads perfectly well,
 * because what makes a button legible is the label on it — `onAccent()` picks
 * white or near-black for that — not the gap between the button and the page.
 * An earlier 2.2 here was stricter than the design this tool exists to
 * reproduce, and it dragged the fox's own orange off to a darker shade for no
 * reason anybody looking at the page would accept. This floor is only trying
 * to catch the real fault: an accent so close to the surface that the button
 * has no edge at all.
 */
const BUTTON_MIN = 1.6;

/**
 * Move the accent until it stands out, keeping its hue and saturation.
 *
 * Nothing in `brandProblem()` stops an accent that matches the card, so a
 * picture whose brightest colour is also its background produced a kit whose
 * buttons were invisible and which the Worker accepted. Lightness is the only
 * thing changed, so it stays the creator's colour rather than becoming a
 * different one.
 */
function separateAccent(accent: string, bg: string, card: string): { accent: string; moved: boolean } {
  const reads = (c: string): boolean => contrast(c, bg) >= BUTTON_MIN && contrast(c, card) >= BUTTON_MIN;
  if (reads(accent)) return { accent, moved: false };
  const [h, s, l] = toHsl(accent);
  // Try both directions and take the nearer one that works, so a mid-toned
  // accent on a mid-toned page is not always dragged the same way.
  for (let step = 1; step <= 20; step++) {
    for (const cand of [fromHsl(h, s, Math.min(1, l + step * 0.04)), fromHsl(h, s, Math.max(0, l - step * 0.04))]) {
      if (reads(cand)) return { accent: cand, moved: true };
    }
  }
  return { accent, moved: true };
}

/**
 * The two surfaces. In a light kit the card sits lighter than the page behind
 * it, which is how the house palette reads and what the rest of the stylesheet
 * assumes; a dark kit is the same idea upside down.
 */
function pickSurfaces(list: Swatch[], dark: boolean, accent: string): { bg: string; card: string } {
  const wide = list.filter((s) => s.share >= 0.02);
  const pool = wide.length ? wide : list;
  const ordered = [...pool].sort((a, b) => (dark ? a.light - b.light : b.light - a.light));
  const first = ordered[0];
  if (!first) return dark ? { bg: '#15101f', card: '#1f1830' } : { bg: '#d9e4eb', card: '#ffffff' };

  // The second surface has to be far enough from the first to be seen as a
  // separate thing. Where the picture has no such colour, it is made from the
  // one we have rather than invented, so the pair still belongs to the picture.
  const apart = ordered.find((s) => Math.abs(s.light - first.light) > 0.08);
  let card = dark ? (apart ? apart.hex : mix(first.hex, accent, 0.12)) : first.hex;
  let bg = dark ? first.hex : (apart ? apart.hex : mix(first.hex, accent, 0.1));

  // A picture of one flat colour gives the same hex twice, and a page whose
  // cards are exactly its background has no cards. Separate them along
  // lightness, keeping the colour, so the result still comes from the picture.
  if (contrast(bg, card) < 1.08) {
    const [hue, sat, lit] = toHsl(card);
    const toward = dark ? Math.min(1, lit + 0.1) : Math.max(0, lit - 0.08);
    if (dark) card = fromHsl(hue, sat, toward);
    else bg = fromHsl(hue, sat, toward);
  }
  return { bg, card };
}

/** The text colour the picture suggests, before it is made to read. */
function seedInk(list: Swatch[], dark: boolean): string {
  const pool = list.filter((s) => s.share >= 0.01);
  const from = pool.length ? pool : list;
  if (!from.length) return dark ? '#ffffff' : '#2e2440';
  // The darkest thing in a light picture, the lightest in a dark one: that is
  // what the picture itself uses for its own lines.
  return from.reduce((a, s) => ((dark ? s.light > a.light : s.light < a.light) ? s : a)).hex;
}

/**
 * Make the three of them readable together, and say what had to move.
 *
 * Two steps, in this order, because moving the text is the smaller change:
 * push the text toward black or white first, and only if that is still not
 * enough move the surfaces the other way. Black on white is 21:1, so the
 * second step always finishes.
 */
function makeReadable(bg: string, card: string, ink: string, dark: boolean): {
  bg: string; card: string; ink: string; inkMoved: boolean; surfaceMoved: boolean;
} {
  const target = dark ? '#ffffff' : '#000000';
  const away = dark ? '#000000' : '#ffffff';
  const reads = (i: string, a: string, b: string): boolean =>
    contrast(i, a) >= TEXT_MIN && contrast(i, b) >= TEXT_MIN;

  let out = ink;
  let inkMoved = false;
  for (let step = 0; step <= 20 && !reads(out, bg, card); step++) {
    out = mix(ink, target, step / 20);
    inkMoved = step > 0;
  }
  if (reads(out, bg, card)) return { bg, card, ink: out, inkMoved, surfaceMoved: false };

  // The picture's surfaces are too close to its lines for any text to sit on
  // them. Keep their hue and move them out of the way.
  let b2 = bg;
  let c2 = card;
  for (let step = 1; step <= 20; step++) {
    b2 = mix(bg, away, step / 20);
    c2 = mix(card, away, step / 20);
    if (reads(out, b2, c2)) break;
  }
  return { bg: b2, card: c2, ink: out, inkMoved: true, surfaceMoved: true };
}

/**
 * The typeface, with the reason, because a choice nobody can explain feels
 * arbitrary.
 *
 * Judged on how colourful the picture is *overall* and how strong its one
 * loudest colour is. The first version asked only for the most colourful
 * pixel anywhere, which is above 0.75 in essentially every real photograph
 * and logo, so every picture got the same answer and the choice meant nothing.
 */
function pickFont(accent: string, pixel: boolean, meanChroma: number, accentChroma: number): { font: KitFont; why: string } {
  if (pixel) return { font: 'jet', why: 'pixel art, so a square-edged face suits it' };
  if (meanChroma < 0.08) return { font: 'fraunces', why: 'nearly colourless, so the headings carry the character' };
  if (accentChroma >= 0.6 && meanChroma >= 0.15) return { font: 'baloo', why: 'bright and playful, like the picture' };
  const [r, g, b] = parse(accent);
  // Cool colours read as the more technical end of the list, warm as the
  // friendlier one. A rough rule, and only ever a starting point: the creator
  // can change it in the same panel.
  return b > r ? { font: 'space', why: 'a cooler palette, so a cleaner face' } : { font: 'dm', why: 'a warm palette, so a plain friendly face' };
}

/** Pull a kit out of already-decoded pixels. Exported so it can be tested without a DOM. */
export function kitFromPixels(data: Uint8ClampedArray, w: number, h: number): KitResult {
  const list = swatches(data);
  const pixel = looksPixelled(data, w, h);
  const accent = pickAccent(list);

  // Weighted by area, so the question is "is this picture mostly light?"
  // rather than "does it contain anything dark?".
  const meanLight = list.reduce((sum, s) => sum + s.light * s.share, 0);
  const dark = meanLight < 0.45;

  const { bg, card } = pickSurfaces(list, dark, accent);
  const seeded = seedInk(list, dark);
  const fixed = makeReadable(bg, card, seeded, dark);
  // After the surfaces are final, not before: whether a button shows up
  // depends on what ended up behind it.
  const button = separateAccent(accent, fixed.bg, fixed.card);
  const meanChroma = list.reduce((sum, s) => sum + s.chroma * s.share, 0);
  const accentChroma = chromaOf(...(parse(accent) as [number, number, number]));
  const { font, why } = pickFont(button.accent, pixel, meanChroma, accentChroma);

  return {
    kit: {
      bg: fixed.bg.toLowerCase(), card: fixed.card.toLowerCase(),
      ink: fixed.ink.toLowerCase(), accent: button.accent.toLowerCase(),
      font, pixel,
    },
    notes: {
      found: list.slice(0, 6).map((s) => s.hex.toLowerCase()),
      fontWhy: why,
      inkMoved: fixed.inkMoved,
      surfaceMoved: fixed.surfaceMoved,
      accentMoved: button.moved,
    },
  };
}

/**
 * The same checks the Worker runs, so the panel can refuse to offer a kit it
 * knows would be rejected. Not a replacement for the Worker's copy: that one
 * is the one that counts, this one is so the creator finds out here.
 */
export function kitProblem(kit: Kit): string | null {
  for (const [on, what] of [[kit.bg, 'the page'], [kit.card, 'a card']] as const) {
    if (contrast(kit.ink, on) < TEXT_MIN) return 'the text would be too faint to read on ' + what;
  }
  // Not one of the Worker's rules, and deliberately checked anyway: it will
  // happily store an accent the same colour as the card, which passes every
  // check it makes and leaves the creator with buttons nobody can see.
  for (const [on, what] of [[kit.bg, 'the page'], [kit.card, 'a card']] as const) {
    if (contrast(kit.accent, on) < BUTTON_MIN) return 'the buttons would not stand out against ' + what;
  }
  return null;
}

/** Read a chosen file into a kit. Rejects anything that is not really an image. */
export async function kitFromFile(file: File): Promise<KitResult> {
  const bitmap = await createImageBitmap(file);
  try {
    // Capped, because a 4000px photograph tells us nothing a 128px one does
    // not, and the block test below wants a size that divides cleanly.
    const scale = Math.min(1, SAMPLE / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    if (!g) throw new Error('this browser will not let us read the picture');
    // Off, or the browser's smoothing invents colours between the real ones
    // and turns pixel art into a blur before we have looked at it.
    g.imageSmoothingEnabled = false;
    g.drawImage(bitmap, 0, 0, w, h);
    const { data } = g.getImageData(0, 0, w, h);
    return kitFromPixels(data, w, h);
  } finally {
    bitmap.close();
  }
}
