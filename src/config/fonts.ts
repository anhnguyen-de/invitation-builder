import { extractLocalFontFamily } from '../utils/localFonts';
import { extractGoogleFontFamily } from '../utils/googleFonts';

export type BuiltInFontId =
  | 'mona-sans'
  | 'be-vietnam-pro'
  | 'source-serif-4'
  | 'ibm-plex-serif'
  | 'montserrat'
  | 'manrope'
  | 'quicksand'
  | 'utm-avo'
  | 'svn-ameyallinda';

/** Supports both built-in font IDs and locally scanned system fonts (`local:<family>`) */
export type FontOptionId = BuiltInFontId | (string & {});

export type FontCategory = 'serif' | 'sans' | 'script';

export interface FontOption {
  id: FontOptionId;
  label: string;
  description: string;
  category: FontCategory;
  family: string;
  stack: string;
  source: string;
  license: string;
}

export interface FontFaceConfig {
  family: string;
  weight: 400 | 500 | 600 | 700;
  style: 'normal' | 'italic';
  src: string;
  format: 'truetype' | 'opentype' | 'woff2';
}

/**
 * Centralized Vietnamese font catalog sourced from D:\Font chữ (read-only).
 */
export const FONT_OPTIONS: FontOption[] = [
  // Serif
  {
    id: 'source-serif-4',
    label: 'Source Serif 4',
    description: 'Trang trọng, cổ điển hiện đại',
    category: 'serif',
    family: 'Source Serif 4',
    stack: "'Source Serif 4', Georgia, serif",
    source: 'D:\\Font chữ\\Source_Serif_4\\static',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  {
    id: 'ibm-plex-serif',
    label: 'IBM Plex Serif',
    description: 'Sắc nét, chuyên nghiệp doanh nghiệp',
    category: 'serif',
    family: 'IBM Plex Serif',
    stack: "'IBM Plex Serif', Georgia, serif",
    source: 'D:\\Font chữ\\IBM_Plex_Serif',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  // Sans-serif
  {
    id: 'mona-sans',
    label: 'Mona Sans',
    description: 'Hiện đại, sắc nét, chuẩn tiêu đề cơ quan/doanh nghiệp',
    category: 'sans',
    family: 'Mona Sans',
    stack: "'Mona Sans', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif",
    source: 'C:\\Users\\laclu\\Downloads\\Mona_Sans-20261202T030742Z-1-001\\Mona_Sans\\static',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  {
    id: 'be-vietnam-pro',
    label: 'Be Vietnam Pro',
    description: 'Chuẩn dấu tiếng Việt, hiện đại',
    category: 'sans',
    family: 'Be Vietnam Pro',
    stack: "'Be Vietnam Pro', system-ui, -apple-system, sans-serif",
    source: 'D:\\Font chữ\\BeVietnam',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  {
    id: 'montserrat',
    label: 'Montserrat',
    description: 'Hình học, nổi bật cho sự kiện',
    category: 'sans',
    family: 'Montserrat',
    stack: "'Montserrat', system-ui, -apple-system, sans-serif",
    source: 'D:\\Font chữ\\Montserrat',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  {
    id: 'manrope',
    label: 'Manrope',
    description: 'Tối giản, thanh lịch, dễ đọc',
    category: 'sans',
    family: 'Manrope',
    stack: "'Manrope', system-ui, -apple-system, sans-serif",
    source: 'D:\\Font chữ\\Manrope\\static',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  {
    id: 'quicksand',
    label: 'Quicksand',
    description: 'Bo tròn mềm mại, thân thiện',
    category: 'sans',
    family: 'Quicksand',
    stack: "'Quicksand', system-ui, -apple-system, sans-serif",
    source: 'D:\\Font chữ\\Quicksand\\static',
    license: 'SIL Open Font License 1.1 (OFL)',
  },
  {
    id: 'utm-avo',
    label: 'UTM Avo',
    description: 'Việt hóa quen thuộc cho ấn phẩm thiệp',
    category: 'sans',
    family: 'UTM Avo',
    stack: "'UTM Avo', system-ui, -apple-system, sans-serif",
    source: 'D:\\Font chữ\\UTM-Avo\\UTM Avo',
    license: 'Thư viện nội bộ (D:\\Font chữ)',
  },
  // Script / Signature
  {
    id: 'svn-ameyallinda',
    label: 'SVN-Ameyallinda Signature',
    description: 'Viết tay mềm mại, nổi bật lời mời',
    category: 'script',
    family: 'SVN-Ameyallinda Signature',
    stack: "'SVN-Ameyallinda Signature', 'Source Serif 4', cursive",
    source: 'D:\\Font chữ\\SVN-AmeyallindaSignature\\OpenType-TT',
    license: 'Thư viện nội bộ (D:\\Font chữ)',
  },
];

export const INVITATION_FONTS = {
  sans: FONT_OPTIONS.find((f) => f.id === 'be-vietnam-pro')!,
  display: FONT_OPTIONS.find((f) => f.id === 'source-serif-4')!,
};

export function getFontOption(id: FontOptionId): FontOption {
  return FONT_OPTIONS.find((f) => f.id === id) ?? INVITATION_FONTS.sans;
}

export function getFontStack(id: FontOptionId): string {
  const localFamily = extractLocalFontFamily(id);
  if (localFamily) {
    const safeFamily = localFamily.replace(/'/g, "\\'");
    return `'${safeFamily}', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif`;
  }
  const googleFamily = extractGoogleFontFamily(id);
  if (googleFamily) {
    const safeFamily = googleFamily.replace(/'/g, "\\'");
    return `'${safeFamily}', 'Be Vietnam Pro', system-ui, -apple-system, sans-serif`;
  }
  return getFontOption(id).stack;
}

export const REGISTERED_FONT_FACES: FontFaceConfig[] = [
  // Be Vietnam Pro
  { family: 'Be Vietnam Pro', weight: 400, style: 'normal', src: '/fonts/be-vietnam-pro/BeVietnamPro-Regular.ttf', format: 'truetype' },
  { family: 'Be Vietnam Pro', weight: 400, style: 'italic', src: '/fonts/be-vietnam-pro/BeVietnamPro-Italic.ttf', format: 'truetype' },
  { family: 'Be Vietnam Pro', weight: 500, style: 'normal', src: '/fonts/be-vietnam-pro/BeVietnamPro-Medium.ttf', format: 'truetype' },
  { family: 'Be Vietnam Pro', weight: 600, style: 'normal', src: '/fonts/be-vietnam-pro/BeVietnamPro-SemiBold.ttf', format: 'truetype' },
  { family: 'Be Vietnam Pro', weight: 700, style: 'normal', src: '/fonts/be-vietnam-pro/BeVietnamPro-Bold.ttf', format: 'truetype' },
  // Source Serif 4
  { family: 'Source Serif 4', weight: 400, style: 'normal', src: '/fonts/source-serif-4/SourceSerif4-Regular.ttf', format: 'truetype' },
  { family: 'Source Serif 4', weight: 400, style: 'italic', src: '/fonts/source-serif-4/SourceSerif4-Italic.ttf', format: 'truetype' },
  { family: 'Source Serif 4', weight: 500, style: 'normal', src: '/fonts/source-serif-4/SourceSerif4-Medium.ttf', format: 'truetype' },
  { family: 'Source Serif 4', weight: 600, style: 'normal', src: '/fonts/source-serif-4/SourceSerif4-SemiBold.ttf', format: 'truetype' },
  { family: 'Source Serif 4', weight: 700, style: 'normal', src: '/fonts/source-serif-4/SourceSerif4-Bold.ttf', format: 'truetype' },
  // IBM Plex Serif
  { family: 'IBM Plex Serif', weight: 400, style: 'normal', src: '/fonts/ibm-plex-serif/IBMPlexSerif-Regular.ttf', format: 'truetype' },
  { family: 'IBM Plex Serif', weight: 400, style: 'italic', src: '/fonts/ibm-plex-serif/IBMPlexSerif-Italic.ttf', format: 'truetype' },
  { family: 'IBM Plex Serif', weight: 500, style: 'normal', src: '/fonts/ibm-plex-serif/IBMPlexSerif-Medium.ttf', format: 'truetype' },
  { family: 'IBM Plex Serif', weight: 600, style: 'normal', src: '/fonts/ibm-plex-serif/IBMPlexSerif-SemiBold.ttf', format: 'truetype' },
  { family: 'IBM Plex Serif', weight: 700, style: 'normal', src: '/fonts/ibm-plex-serif/IBMPlexSerif-Bold.ttf', format: 'truetype' },
  // Montserrat
  { family: 'Montserrat', weight: 400, style: 'normal', src: '/fonts/montserrat/Montserrat-VariableFont_wght.ttf', format: 'truetype' },
  { family: 'Montserrat', weight: 600, style: 'normal', src: '/fonts/montserrat/Montserrat-VariableFont_wght.ttf', format: 'truetype' },
  { family: 'Montserrat', weight: 700, style: 'normal', src: '/fonts/montserrat/Montserrat-VariableFont_wght.ttf', format: 'truetype' },
  // Manrope
  { family: 'Manrope', weight: 400, style: 'normal', src: '/fonts/manrope/Manrope-Regular.ttf', format: 'truetype' },
  { family: 'Manrope', weight: 500, style: 'normal', src: '/fonts/manrope/Manrope-Medium.ttf', format: 'truetype' },
  { family: 'Manrope', weight: 600, style: 'normal', src: '/fonts/manrope/Manrope-SemiBold.ttf', format: 'truetype' },
  { family: 'Manrope', weight: 700, style: 'normal', src: '/fonts/manrope/Manrope-Bold.ttf', format: 'truetype' },
  // Quicksand
  { family: 'Quicksand', weight: 400, style: 'normal', src: '/fonts/quicksand/Quicksand-Regular.ttf', format: 'truetype' },
  { family: 'Quicksand', weight: 500, style: 'normal', src: '/fonts/quicksand/Quicksand-Medium.ttf', format: 'truetype' },
  { family: 'Quicksand', weight: 600, style: 'normal', src: '/fonts/quicksand/Quicksand-SemiBold.ttf', format: 'truetype' },
  { family: 'Quicksand', weight: 700, style: 'normal', src: '/fonts/quicksand/Quicksand-Bold.ttf', format: 'truetype' },
  // UTM Avo
  { family: 'UTM Avo', weight: 400, style: 'normal', src: '/fonts/utm-avo/UTMAvo-Regular.ttf', format: 'truetype' },
  { family: 'UTM Avo', weight: 700, style: 'normal', src: '/fonts/utm-avo/UTMAvo-Bold.ttf', format: 'truetype' },
  // SVN-Ameyallinda Signature
  { family: 'SVN-Ameyallinda Signature', weight: 400, style: 'normal', src: '/fonts/svn-ameyallinda/SVN-AmeyallindaSignature.ttf', format: 'truetype' },
  // Mona Sans
  { family: 'Mona Sans', weight: 400, style: 'normal', src: '/fonts/mona-sans/MonaSans-Regular.ttf', format: 'truetype' },
  { family: 'Mona Sans', weight: 400, style: 'italic', src: '/fonts/mona-sans/MonaSans-Italic.ttf', format: 'truetype' },
  { family: 'Mona Sans', weight: 500, style: 'normal', src: '/fonts/mona-sans/MonaSans-Medium.ttf', format: 'truetype' },
  { family: 'Mona Sans', weight: 600, style: 'normal', src: '/fonts/mona-sans/MonaSans-SemiBold.ttf', format: 'truetype' },
  { family: 'Mona Sans', weight: 700, style: 'normal', src: '/fonts/mona-sans/MonaSans-Bold.ttf', format: 'truetype' },
];

const VIETNAMESE_LOAD_SAMPLE =
  'Trân trọng kính mời — Nội dung chương trình Đđ Ăă Ââ Êê Ôô Ơơ Ưư';

export async function preloadInvitationFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;

  await Promise.allSettled(
    REGISTERED_FONT_FACES.map((face) =>
      document.fonts.load(
        `${face.style} ${face.weight} 16px "${face.family}"`,
        VIETNAMESE_LOAD_SAMPLE,
      ),
    ),
  );
  await document.fonts.ready;
}
