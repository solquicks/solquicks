import type { CreatorBrand } from './store';

// A creator's own look: four colours, a heading typeface, and whether their
// picture is pixel art. The Worker has already checked all of it
// (cleanBrand); it is checked again here because this is where it meets the
// page. Values only ever go through setProperty under names fixed in this
// file, so nothing a creator chose can become a style rule. The other shades
// are worked out from the four here, each checked to be readable; app/brand.css
// keeps payment, wallet and warning panels in the house colours.

const HEX = /^#[0-9a-f]{6}$/i;

/** Same ids as BRAND_FONTS in the Worker. All on Google Fonts. */
const FONTS: Record<string, string> = {
  baloo: 'Baloo 2', nunito: 'Nunito', inter: 'Inter', space: 'Space Grotesk',
  dm: 'DM Sans', fraunces: 'Fraunces', jet: 'JetBrains Mono',
};
/** Already loaded by the page head. */
const LOADED = ['baloo', 'nunito'];

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** White, or near-black when white would be faint: whichever reads better on the accent. */
export const onAccent = (accent: string): string =>
  contrast('#ffffff', accent) >= 3 || contrast('#ffffff', accent) >= contrast('#15101f', accent) ? '#ffffff' : '#15101f';

const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** `share` of b in a. */
const mix = (a: string, b: string, share: number): string => {
  const y = rgb(b);
  return '#' + rgb(a).map((v, i) => Math.round(v + (y[i] - v) * share).toString(16).padStart(2, '0')).join('');
};

/** Body text, WCAG AA. */
const READABLE = 4.5;

/**
 * Every shade the stylesheet reads. The Worker promises only that the text
 * colour reads (7:1) on the page and on a card, so anything softer or coloured
 * is moved towards it until it reads too: a red that is fixed would vanish on
 * some card somebody is allowed to pick.
 */
export function brandShades({ bg, card, ink, accent }: Pick<CreatorBrand, 'bg' | 'card' | 'ink' | 'accent'>): Record<string, string> {
  let tint = 0.2;
  while (tint > 0 && contrast(ink, mix(card, accent, tint)) < READABLE + 0.5) tint -= 0.02;
  const soft = mix(card, accent, Math.max(0, tint));
  const surfaces = [bg, card, mix(card, bg, 0.45), soft];
  const text = (from: string): string => {
    for (let share = 0; share < 1; share += 0.04) {
      const c = mix(from, ink, share);
      if (surfaces.every((on) => contrast(c, on) >= READABLE)) return c;
    }
    return ink;
  };
  return {
    '--bg': bg,
    '--bg-deep': mix(bg, ink, 0.12),
    '--card': card,
    '--cream': mix(card, bg, 0.45),
    '--ink': ink,
    '--ink-soft': text(mix(card, ink, 0.86)),
    '--muted': text(mix(card, ink, 0.74)),
    '--orange': accent,
    '--orange-deep': text(accent),
    '--orange-soft': soft,
    '--green': text('#2fa463'),
    '--crimson': text('#d64570'),
    '--on-accent': onAccent(accent),
    '--on-ink': card,
  };
}

export function applyBrand(brand: CreatorBrand | null | undefined): void {
  if (!brand) return;
  const { bg, card, ink, accent } = brand;
  if (![bg, card, ink, accent].every((c) => typeof c === 'string' && HEX.test(c))) return;
  const root = document.documentElement;
  root.dataset.brand = '1';
  if (brand.pixel === true) root.dataset.pixel = '1';
  for (const [name, value] of Object.entries(brandShades({ bg, card, ink, accent }))) root.style.setProperty(name, value);

  const id = String(brand.font);
  const family = Object.hasOwn(FONTS, id) ? FONTS[id] : null;
  if (!family) return;
  root.style.setProperty('--font-head', `'${family}', 'Baloo 2', sans-serif`);
  if (LOADED.includes(id)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=' + family.replace(/ /g, '+') + ':wght@600;700&display=swap';
  document.head.appendChild(link);
}
