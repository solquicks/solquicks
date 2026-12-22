import type { CreatorBrand } from './store';

// A creator's own look: four colours, a heading typeface, and whether their
// picture is pixel art. The Worker has already checked all of it
// (cleanBrand); it is checked again here because this is where it meets the
// page. Values only ever go through setProperty under names fixed in this
// file, so nothing a creator chose can become a style rule. The softer shades
// are mixed from the four in app/brand.css, which also keeps payment, wallet
// and warning panels in the house colours.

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

export function applyBrand(brand: CreatorBrand | null | undefined): void {
  if (!brand) return;
  const { bg, card, ink, accent } = brand;
  if (![bg, card, ink, accent].every((c) => typeof c === 'string' && HEX.test(c))) return;
  const root = document.documentElement;
  root.dataset.brand = '1';
  if (brand.pixel === true) root.dataset.pixel = '1';
  root.style.setProperty('--bg', bg);
  root.style.setProperty('--card', card);
  root.style.setProperty('--ink', ink);
  root.style.setProperty('--orange', accent);
  root.style.setProperty('--on-accent', onAccent(accent));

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
