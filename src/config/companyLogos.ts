import type { UploadedImage } from '../types/invitation';

export interface CompanyLogoPreset {
  id: string;
  label: string;
  hint: string;
  fileName: string;
  src: string;
  previewSurface: 'light' | 'dark';
}

export const COMPANY_LOGO_PRESETS: CompanyLogoPreset[] = [
  {
    id: 'gtinx-color',
    label: 'GTINX — Màu gốc',
    hint: 'Không slogan',
    fileName: 'logo GTINX.webp',
    src: '/logos/gtinx/logo-gtinx.webp',
    previewSurface: 'light',
  },
  {
    id: 'gtinx-slogan-color',
    label: 'GTINX Slogan — Màu gốc',
    hint: 'Có slogan',
    fileName: 'logo GTINX slogan.webp',
    src: '/logos/gtinx/logo-gtinx-slogan.webp',
    previewSurface: 'light',
  },
  {
    id: 'gtinx-black',
    label: 'GTINX — Đen',
    hint: 'Phù hợp nền sáng',
    fileName: 'logo GTINX black.webp',
    src: '/logos/gtinx/logo-gtinx-black.webp',
    previewSurface: 'light',
  },
  {
    id: 'gtinx-slogan-black',
    label: 'GTINX Slogan — Đen',
    hint: 'Phù hợp nền sáng',
    fileName: 'logo GTINX slogan black.webp',
    src: '/logos/gtinx/logo-gtinx-slogan-black.webp',
    previewSurface: 'light',
  },
  {
    id: 'gtinx-white',
    label: 'GTINX — Trắng',
    hint: 'Phù hợp nền tối',
    fileName: 'logo GTINX white.webp',
    src: '/logos/gtinx/logo-gtinx-white.webp',
    previewSurface: 'dark',
  },
  {
    id: 'gtinx-slogan-white',
    label: 'GTINX Slogan — Trắng',
    hint: 'Phù hợp nền tối',
    fileName: 'logo GTINX slogan white.webp',
    src: '/logos/gtinx/logo-gtinx-slogan-white.webp',
    previewSurface: 'dark',
  },
];

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu logo có sẵn.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi tải logo có sẵn.'));
    reader.readAsDataURL(blob);
  });
}

function getDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 300,
        height: img.naturalHeight || 120,
      });
    img.onerror = () => reject(new Error('Không thể hiển thị logo đã chọn.'));
    img.src = dataUrl;
  });
}

export async function loadPresetLogo(
  preset: CompanyLogoPreset,
): Promise<UploadedImage> {
  const response = await fetch(preset.src);
  if (!response.ok) {
    throw new Error(`Không thể tải logo "${preset.label}".`);
  }
  const blob = await response.blob();
  const dataUrl = await blobToDataUrl(blob);
  const { width, height } = await getDimensions(dataUrl);

  return {
    dataUrl,
    fileName: preset.fileName,
    mimeType: blob.type || 'image/webp',
    width,
    height,
  };
}
