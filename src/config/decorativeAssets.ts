export type DecorativeAssetCategory =
  | 'all'
  | 'balloon'
  | 'cake'
  | 'party'
  | 'effect';

export interface DecorativeAssetPreset {
  id: string;
  label: string;
  category: Exclude<DecorativeAssetCategory, 'all'>;
  src: string;
  defaultWidth: number;
  defaultLayer: 'back' | 'front';
  darkPreviewBg?: boolean;
}

export const DECORATIVE_ASSET_CATEGORIES: {
  id: DecorativeAssetCategory;
  label: string;
}[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'balloon', label: 'Bóng bay' },
  { id: 'cake', label: 'Bánh & Nến' },
  { id: 'party', label: 'Tiệc & Quà' },
  { id: 'effect', label: 'Hiệu ứng' },
];

export const BIRTHDAY_DECORATIVE_ASSETS: DecorativeAssetPreset[] = [
  {
    id: 'balloon-cluster-pastel',
    label: 'Bóng bay Pastel',
    category: 'balloon',
    src: '/assets/birthday/balloon-cluster-pastel.png',
    defaultWidth: 190,
    defaultLayer: 'front',
  },
  {
    id: 'balloon-cluster-gold-luxe',
    label: 'Bóng bay Vàng kim',
    category: 'balloon',
    src: '/assets/birthday/balloon-cluster-gold-luxe.png',
    defaultWidth: 190,
    defaultLayer: 'front',
  },
  {
    id: 'birthday-cake',
    label: 'Bánh sinh nhật',
    category: 'cake',
    src: '/assets/birthday/birthday-cake.png',
    defaultWidth: 180,
    defaultLayer: 'front',
  },
  {
    id: 'birthday-candles',
    label: 'Nến sinh nhật',
    category: 'cake',
    src: '/assets/birthday/birthday-candles.png',
    defaultWidth: 140,
    defaultLayer: 'front',
  },
  {
    id: 'party-hat',
    label: 'Mũ sinh nhật',
    category: 'party',
    src: '/assets/birthday/party-hat.svg',
    defaultWidth: 130,
    defaultLayer: 'front',
  },
  {
    id: 'gift-box',
    label: 'Hộp quà nơ vàng',
    category: 'party',
    src: '/assets/birthday/gift-box.svg',
    defaultWidth: 145,
    defaultLayer: 'front',
  },
  {
    id: 'bunting-garland',
    label: 'Dây cờ tam giác',
    category: 'party',
    src: '/assets/birthday/bunting-garland.svg',
    defaultWidth: 340,
    defaultLayer: 'front',
  },
  {
    id: 'confetti-burst',
    label: 'Pháo giấy Confetti',
    category: 'effect',
    src: '/assets/birthday/confetti-burst.svg',
    defaultWidth: 240,
    defaultLayer: 'back',
  },
  {
    id: 'fireworks-gold',
    label: 'Pháo hoa vàng',
    category: 'effect',
    src: '/assets/birthday/fireworks-gold.png',
    defaultWidth: 230,
    defaultLayer: 'back',
    darkPreviewBg: true,
  },
  {
    id: 'light-effect-sparkle',
    label: 'Ánh sáng Bokeh',
    category: 'effect',
    src: '/assets/birthday/light-effect-sparkle.svg',
    defaultWidth: 260,
    defaultLayer: 'back',
    darkPreviewBg: true,
  },
];

const dataUrlCache = new Map<string, string>();

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu asset trang trí.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi tải asset trang trí.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Loads a public asset URL into a data URL (cached) so html-to-image PNG export
 * renders it reliably without external fetch issues.
 */
export async function loadDecorativeAssetDataUrl(src: string): Promise<string> {
  const cached = dataUrlCache.get(src);
  if (cached) return cached;

  const response = await fetch(src);
  if (!response.ok) {
    throw new Error('Không thể tải asset trang trí.');
  }
  const blob = await response.blob();
  const dataUrl = await blobToDataUrl(blob);
  dataUrlCache.set(src, dataUrl);
  return dataUrl;
}
