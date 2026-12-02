export interface LocalFontData {
  family: string;
  fullName: string;
  postscriptName: string;
  style: string;
  blob: () => Promise<Blob>;
}

declare global {
  interface Window {
    queryLocalFonts?: () => Promise<LocalFontData[]>;
  }
}

export const LOCAL_FONT_PREFIX = 'local:';

// In-memory cache of scanned fonts from the user's machine
const localFontsByFamily = new Map<string, LocalFontData[]>();
const embeddedFamilies = new Set<string>();

export function isLocalFontApiSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.queryLocalFonts === 'function'
  );
}

export function isLocalFontId(fontId: string): boolean {
  return fontId.startsWith(LOCAL_FONT_PREFIX);
}

export function toLocalFontId(family: string): string {
  return `${LOCAL_FONT_PREFIX}${family}`;
}

export function extractLocalFontFamily(fontId: string): string | null {
  if (!isLocalFontId(fontId)) return null;
  return fontId.slice(LOCAL_FONT_PREFIX.length);
}

/**
 * Prompts the browser (Chrome/Edge) to list all locally installed system fonts.
 * Returns a deduplicated, sorted list of font family names.
 */
export async function queryInstalledFontFamilies(): Promise<string[]> {
  if (!isLocalFontApiSupported() || !window.queryLocalFonts) {
    throw new Error(
      'Trình duyệt hiện tại chưa hỗ trợ quét font hệ thống. Vui lòng dùng Chrome hoặc Edge trên máy tính.',
    );
  }

  let fontList: LocalFontData[];
  try {
    fontList = await window.queryLocalFonts();
  } catch (err) {
    console.error('queryLocalFonts failed:', err);
    throw new Error(
      'Chưa được cấp quyền đọc font trên máy. Vui lòng cho phép quyền truy cập font trên trình duyệt và thử lại.',
    );
  }

  localFontsByFamily.clear();
  for (const font of fontList) {
    const family = font.family?.trim();
    if (!family) continue;
    const existing = localFontsByFamily.get(family);
    if (existing) {
      existing.push(font);
    } else {
      localFontsByFamily.set(family, [font]);
    }
  }

  return Array.from(localFontsByFamily.keys()).sort((a, b) =>
    a.localeCompare(b, 'vi', { sensitivity: 'base' }),
  );
}

function inferWeightAndStyle(styleName: string): {
  weight: number;
  style: 'normal' | 'italic';
} {
  const lower = styleName.toLowerCase();
  const isItalic = lower.includes('italic') || lower.includes('oblique');
  let weight = 400;
  if (lower.includes('black') || lower.includes('heavy')) weight = 900;
  else if (lower.includes('extrabold') || lower.includes('ultrabold')) weight = 800;
  else if (lower.includes('semibold') || lower.includes('demibold')) weight = 600;
  else if (lower.includes('bold')) weight = 700;
  else if (lower.includes('medium')) weight = 500;
  else if (lower.includes('light')) weight = 300;
  else if (lower.includes('thin')) weight = 100;
  return { weight, style: isItalic ? 'italic' : 'normal' };
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu font.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc dữ liệu font.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Embeds a selected local font family as inline @font-face data URLs
 * so html-to-image PNG exports render the exact local font accurately.
 */
export async function ensureLocalFontEmbedded(family: string): Promise<void> {
  if (typeof document === 'undefined' || embeddedFamilies.has(family)) return;

  const variants = localFontsByFamily.get(family);
  if (!variants || variants.length === 0) return;

  // Pick up to 4 most useful variants (Regular, Bold, SemiBold/Medium, Italic) to keep memory light
  const picked = new Map<string, LocalFontData>();
  for (const v of variants) {
    const { weight, style } = inferWeightAndStyle(v.style || '');
    const key = `${weight}-${style}`;
    if (!picked.has(key) && (weight === 400 || weight === 500 || weight === 600 || weight === 700)) {
      picked.set(key, v);
    }
  }
  if (picked.size === 0) {
    picked.set('400-normal', variants[0]);
  }

  const rules: string[] = [];
  const escapedFamily = family.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

  for (const [key, variant] of picked.entries()) {
    try {
      const [wStr, style] = key.split('-');
      const blob = await variant.blob();
      const dataUrl = await blobToDataUrl(blob);
      rules.push(
        `@font-face { font-family: '${escapedFamily}'; src: url('${dataUrl}'); font-weight: ${wStr}; font-style: ${style}; font-display: swap; }`,
      );
    } catch {
      // Skip unreadable variant
    }
  }

  if (rules.length > 0) {
    const styleEl = document.createElement('style');
    styleEl.setAttribute('data-local-font', family);
    styleEl.textContent = rules.join('\n');
    document.head.appendChild(styleEl);
    embeddedFamilies.add(family);
    if ('fonts' in document) {
      await document.fonts.ready;
    }
  }
}

export async function embedUsedLocalFonts(fontIds: string[]): Promise<void> {
  const uniqueFamilies = new Set<string>();
  for (const id of fontIds) {
    const family = extractLocalFontFamily(id);
    if (family) uniqueFamilies.add(family);
  }
  await Promise.all(
    Array.from(uniqueFamilies).map((family) => ensureLocalFontEmbedded(family)),
  );
}
