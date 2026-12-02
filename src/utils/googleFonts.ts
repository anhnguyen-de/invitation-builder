export const GOOGLE_FONT_PREFIX = 'gfont:';
export const GOOGLE_FONTS_VIETNAMESE_URL =
  'https://fonts.google.com/?subset=vietnamese';

export interface GoogleFontPreset {
  family: string;
  category: 'serif' | 'sans' | 'script';
}

export const GOOGLE_VIETNAMESE_FONTS: GoogleFontPreset[] = [
  // Serif
  { family: 'Playfair Display', category: 'serif' },
  { family: 'Cormorant Garamond', category: 'serif' },
  { family: 'Lora', category: 'serif' },
  { family: 'Merriweather', category: 'serif' },
  { family: 'EB Garamond', category: 'serif' },
  { family: 'Spectral', category: 'serif' },
  { family: 'Prata', category: 'serif' },
  // Sans-serif
  { family: 'Inter', category: 'sans' },
  { family: 'Plus Jakarta Sans', category: 'sans' },
  { family: 'Roboto', category: 'sans' },
  { family: 'Open Sans', category: 'sans' },
  { family: 'Lexend', category: 'sans' },
  { family: 'Nunito', category: 'sans' },
  { family: 'Raleway', category: 'sans' },
  { family: 'Josefin Sans', category: 'sans' },
  { family: 'Space Grotesk', category: 'sans' },
  { family: 'Oswald', category: 'sans' },
  // Script & Display (Vietnamese-friendly)
  { family: 'Dancing Script', category: 'script' },
  { family: 'Great Vibes', category: 'script' },
  { family: 'Pacifico', category: 'script' },
  { family: 'Allura', category: 'script' },
  { family: 'Charm', category: 'script' },
  { family: 'Alex Brush', category: 'script' },
  { family: 'Pinyon Script', category: 'script' },
  { family: 'Lobster', category: 'script' },
  { family: 'Sriracha', category: 'script' },
];

const loadedCssCache = new Map<string, string>();
const embeddedGoogleFamilies = new Set<string>();

export function isGoogleFontId(fontId: string): boolean {
  return fontId.startsWith(GOOGLE_FONT_PREFIX);
}

export function toGoogleFontId(family: string): string {
  return `${GOOGLE_FONT_PREFIX}${family}`;
}

export function extractGoogleFontFamily(fontId: string): string | null {
  if (!isGoogleFontId(fontId)) return null;
  return fontId.slice(GOOGLE_FONT_PREFIX.length);
}

/**
 * Parses either a Google Fonts URL (e.g. https://fonts.google.com/specimen/Playfair+Display)
 * or a plain font family name (e.g. "Playfair Display").
 */
export function parseGoogleFontInput(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // 1. fonts.google.com/specimen/Playfair+Display?...
  const specimenMatch = /fonts\.google\.com\/specimen\/([^/?#]+)/i.exec(trimmed);
  if (specimenMatch) {
    return decodeURIComponent(specimenMatch[1].replace(/\+/g, ' ')).trim();
  }

  // 2. fonts.googleapis.com/css2?family=Playfair+Display:wght@...
  const css2Match = /[?&]family=([^:&]+)/i.exec(trimmed);
  if (css2Match) {
    return decodeURIComponent(css2Match[1].replace(/\+/g, ' ')).trim();
  }

  // 3. Plain font family name (reject arbitrary URLs)
  if (/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const cleaned = trimmed.replace(/\s+/g, ' ');
  return cleaned.length >= 2 && cleaned.length <= 80 ? cleaned : null;
}

async function fetchGoogleFontCss(family: string): Promise<string> {
  const encoded = encodeURIComponent(family).replace(/%20/g, '+');

  // Try multi-weight first, then fall back to default weight (for single-weight script fonts)
  const urls = [
    `https://fonts.googleapis.com/css2?family=${encoded}:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap`,
    `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;600;700&display=swap`,
    `https://fonts.googleapis.com/css2?family=${encoded}&display=swap`,
  ];

  for (const url of urls) {
    const res = await fetch(url);
    if (res.ok) {
      const css = await res.text();
      if (css.includes('@font-face')) {
        return css;
      }
    }
  }

  throw new Error(
    `Không tìm thấy font "${family}" trên Google Fonts. Vui lòng kiểm tra lại tên hoặc link font.`,
  );
}

/**
 * Loads a Google Font family dynamically into the page and waits for Vietnamese glyphs.
 */
export async function loadGoogleFont(family: string): Promise<void> {
  if (typeof document === 'undefined') return;

  let css = loadedCssCache.get(family);
  if (!css) {
    css = await fetchGoogleFontCss(family);
    loadedCssCache.set(family, css);

    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-google-font', family);
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  if ('fonts' in document) {
    const sample =
      'Trân trọng kính mời — Nội dung chương trình Đđ Ăă Ââ Êê Ôô Ơơ Ưư';
    await Promise.allSettled([
      document.fonts.load(`400 16px "${family}"`, sample),
      document.fonts.load(`700 16px "${family}"`, sample),
    ]);
    await document.fonts.ready;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu font Google.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc dữ liệu font Google.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Inlines all remote font URLs inside a loaded Google Font stylesheet as base64 data URLs
 * so html-to-image PNG export renders the exact Google Font without any CORS/network issues.
 */
export async function ensureGoogleFontEmbedded(family: string): Promise<void> {
  if (typeof document === 'undefined' || embeddedGoogleFamilies.has(family)) {
    return;
  }

  await loadGoogleFont(family);
  const rawCss = loadedCssCache.get(family);
  if (!rawCss) return;

  const urlRegex = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g;
  const matches = Array.from(rawCss.matchAll(urlRegex));
  const uniqueUrls = Array.from(new Set(matches.map((m) => m[1])));

  let inlinedCss = rawCss;
  await Promise.all(
    uniqueUrls.map(async (fontUrl) => {
      try {
        const res = await fetch(fontUrl);
        if (!res.ok) return;
        const blob = await res.blob();
        const dataUrl = await blobToDataUrl(blob);
        inlinedCss = inlinedCss.split(fontUrl).join(dataUrl);
      } catch {
        // Keep original URL if individual subset fails
      }
    }),
  );

  const existingStyle = document.querySelector<HTMLStyleElement>(
    `style[data-google-font="${CSS.escape(family)}"]`,
  );
  if (existingStyle) {
    existingStyle.textContent = inlinedCss;
  }

  embeddedGoogleFamilies.add(family);
  if ('fonts' in document) {
    await document.fonts.ready;
  }
}

export async function embedUsedGoogleFonts(fontIds: string[]): Promise<void> {
  const uniqueFamilies = new Set<string>();
  for (const id of fontIds) {
    const family = extractGoogleFontFamily(id);
    if (family) uniqueFamilies.add(family);
  }
  await Promise.all(
    Array.from(uniqueFamilies).map((family) => ensureGoogleFontEmbedded(family)),
  );
}
