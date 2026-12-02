import type {
  CardFormat,
  TextTheme,
  UploadedImage,
} from '../types/invitation';

export interface BackgroundPreset {
  id: string;
  format: CardFormat;
  label: string;
  hint: string;
  fileName: string;
  src: string;
  recommendedTextTheme: TextTheme;
}

export const SINGLE_BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'single-emerald-wave',
    format: 'single',
    label: 'Xanh ngọc lục bảo',
    hint: 'Nền tối · Sóng xanh',
    fileName: 'Emerald Wave Gradient Background.png',
    src: '/backgrounds/single/single-1.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-light-paper',
    format: 'single',
    label: 'Giấy sáng sóng xanh',
    hint: 'Nền sáng · Thanh lịch',
    fileName: 'Group 20 (Thiệp đơn).png',
    src: '/backgrounds/single/single-2.png',
    recommendedTextTheme: 'dark',
  },
];

export const DOUBLE_BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'double-mint-tech',
    format: 'double',
    label: 'Xanh sáng công nghệ',
    hint: 'Nền sáng · 2 mặt liền mạch',
    fileName: 'Tech Mint Double Background.jpg',
    src: '/backgrounds/double/double-1.jpg',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'double-emerald-g',
    format: 'double',
    label: 'Xanh đậm biểu tượng G',
    hint: 'Nền tối · 2 mặt liền mạch',
    fileName: 'Group 10.png',
    src: '/backgrounds/double/double-2.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-light-wave',
    format: 'double',
    label: 'Giấy sáng viền sóng',
    hint: 'Nền sáng · 2 mặt liền mạch',
    fileName: 'Group 20 (Thiệp gấp đôi).png',
    src: '/backgrounds/double/double-3.png',
    recommendedTextTheme: 'dark',
  },
];

export function getBackgroundPresetsForFormat(
  format: CardFormat,
): BackgroundPreset[] {
  return format === 'double'
    ? DOUBLE_BACKGROUND_PRESETS
    : SINGLE_BACKGROUND_PRESETS;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu ảnh nền mẫu.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi tải ảnh nền mẫu.'));
    reader.readAsDataURL(blob);
  });
}

function getDimensions(
  dataUrl: string,
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 1120,
        height: img.naturalHeight || 792,
      });
    img.onerror = () => reject(new Error('Không thể hiển thị ảnh nền mẫu.'));
    img.src = dataUrl;
  });
}

export async function loadPresetBackground(
  preset: BackgroundPreset,
): Promise<UploadedImage> {
  const response = await fetch(preset.src);
  if (!response.ok) {
    throw new Error(`Không thể tải ảnh nền mẫu "${preset.label}".`);
  }
  const blob = await response.blob();
  const dataUrl = await blobToDataUrl(blob);
  const { width, height } = await getDimensions(dataUrl);

  return {
    dataUrl,
    fileName: preset.fileName,
    mimeType: blob.type || 'image/png',
    width,
    height,
  };
}
