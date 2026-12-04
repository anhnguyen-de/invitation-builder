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
    id: 'single-bday-pastel-watercolor',
    format: 'single',
    label: 'Sinh nhật · Màu nước Pastel',
    hint: 'Nền sáng · Hoa lá & kim tuyến',
    fileName: 'Birthday Pastel Watercolor Floral.png',
    src: '/backgrounds/single/single-bday-pastel-watercolor.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'single-bday-midnight-gold',
    format: 'single',
    label: 'Sinh nhật · Đêm lụa vàng kim',
    hint: 'Nền tối · Bokeh sang trọng',
    fileName: 'Birthday Midnight Gold Silk Bokeh.png',
    src: '/backgrounds/single/single-bday-midnight-gold.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-bday-pop-confetti',
    format: 'single',
    label: 'Sinh nhật · Ruy băng Pop 3D',
    hint: 'Nền sáng · Trẻ trung năng động',
    fileName: 'Birthday Pop 3D Confetti Ribbons.png',
    src: '/backgrounds/single/single-bday-pop-confetti.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'single-emerald-wave',
    format: 'single',
    label: 'Xanh ngọc lục bảo',
    hint: 'Nền tối · Sóng xanh',
    fileName: 'Emerald Wave Gradient Background.png',
    src: '/backgrounds/single/single-emerald-wave.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-light-paper',
    format: 'single',
    label: 'Giấy sáng sóng xanh',
    hint: 'Nền sáng · Thanh lịch',
    fileName: 'Group 20 (Thiệp đơn).png',
    src: '/backgrounds/single/single-light-paper.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'single-elegant-green',
    format: 'single',
    label: 'Sóng xanh thanh lịch',
    hint: 'Sóng xanh · Doanh nghiệp',
    fileName: 'Elegant Green Wave Invitation Background.png',
    src: '/backgrounds/single/single-elegant-green.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'single-crimson-glass',
    format: 'single',
    label: 'Sóng kính đỏ đô',
    hint: 'Nền tối · Đỏ sang trọng',
    fileName: 'Abstract Crimson Glass Wave Background.png',
    src: '/backgrounds/single/single-crimson-glass.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-blue-gold',
    format: 'single',
    label: 'Sóng xanh ánh vàng',
    hint: 'Xanh dương · Điểm vàng',
    fileName: 'Ethereal Blue Waves with Golden Accents.png',
    src: '/backgrounds/single/single-blue-gold.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-neon-holographic',
    format: 'single',
    label: 'Sóng Hologram xanh',
    hint: 'Nền tối · Công nghệ',
    fileName: 'Futuristic Neon Blue Holographic Waves.png',
    src: '/backgrounds/single/single-neon-holographic.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-cyber-loop',
    format: 'single',
    label: 'Chân trời Cyber Neon',
    hint: 'Nền tối · Hiện đại',
    fileName: 'Neon Cyber Horizon Loop.png',
    src: '/backgrounds/single/single-cyber-loop.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-data-highway',
    format: 'single',
    label: 'Xa lộ dữ liệu Neon',
    hint: 'Nền tối · Công nghệ số',
    fileName: 'Neon Horizon Data Highway.png',
    src: '/backgrounds/single/single-data-highway.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-bday-pastel-watercolor',
    format: 'single',
    label: 'Màu nước hoa lá Pastel',
    hint: 'Sinh nhật · Nền sáng',
    fileName: 'Birthday Pastel Watercolor Botanical.png',
    src: '/backgrounds/single/single-bday-pastel-watercolor.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'single-bday-midnight-gold',
    format: 'single',
    label: 'Lụa đêm Bokeh vàng kim',
    hint: 'Sinh nhật · Sang trọng',
    fileName: 'Birthday Midnight Silk Gold Bokeh.png',
    src: '/backgrounds/single/single-bday-midnight-gold.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'single-bday-pop-confetti',
    format: 'single',
    label: 'Ruy băng 3D sắc màu',
    hint: 'Sinh nhật · Tươi vui',
    fileName: 'Birthday 3D Pop Confetti Ribbons.png',
    src: '/backgrounds/single/single-bday-pop-confetti.png',
    recommendedTextTheme: 'dark',
  },
];

export const DOUBLE_BACKGROUND_PRESETS: BackgroundPreset[] = [
  {
    id: 'double-bday-warm-floral',
    format: 'double',
    label: 'Sinh nhật · Hoa Boho ấm áp',
    hint: 'Nền sáng · 2 mặt · Nghệ thuật',
    fileName: 'Birthday Warm Boho Floral Spread.png',
    src: '/backgrounds/double/double-bday-warm-floral.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'double-bday-starlight-gala',
    format: 'double',
    label: 'Sinh nhật · Pháo hoa Gala đêm',
    hint: 'Nền tối · 2 mặt · Lộng lẫy',
    fileName: 'Birthday Starlight Fireworks Gala.png',
    src: '/backgrounds/double/double-bday-starlight-gala.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-bday-pastel-garland',
    format: 'double',
    label: 'Sinh nhật · Dây cờ Pastel tươi',
    hint: 'Nền sáng · 2 mặt · Hiện đại',
    fileName: 'Birthday Pastel Paper Garland.png',
    src: '/backgrounds/double/double-bday-pastel-garland.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'double-mint-tech',
    format: 'double',
    label: 'Xanh sáng công nghệ',
    hint: 'Nền sáng · 2 mặt',
    fileName: 'Tech Mint Double Background.jpg',
    src: '/backgrounds/double/double-mint-tech.jpg',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'double-emerald-g',
    format: 'double',
    label: 'Xanh đậm biểu tượng G',
    hint: 'Nền tối · 2 mặt',
    fileName: 'Group 10.png',
    src: '/backgrounds/double/double-emerald-g.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-light-wave',
    format: 'double',
    label: 'Giấy sáng viền sóng',
    hint: 'Nền sáng · 2 mặt',
    fileName: 'Group 20 (Thiệp gấp đôi).png',
    src: '/backgrounds/double/double-light-wave.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'double-emerald-gold',
    format: 'double',
    label: 'Sóng xanh ngọc ánh vàng',
    hint: 'Nền tối · Sang trọng',
    fileName: 'Emerald Gold Wave Background.png',
    src: '/backgrounds/double/double-emerald-gold.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-burgundy-gold',
    format: 'double',
    label: 'Đỏ rượu vàng kim',
    hint: 'Nền tối · Tiệc cuối năm',
    fileName: 'Elegant Burgundy Gold Year-End Celebration.png',
    src: '/backgrounds/double/double-burgundy-gold.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-luxe-blue-gold',
    format: 'double',
    label: 'Xanh navy vàng kim',
    hint: 'Nền tối · Cao cấp',
    fileName: 'Luxe Blue and Gold Year-End Celebration.png',
    src: '/backgrounds/double/double-luxe-blue-gold.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-light-corridor',
    format: 'double',
    label: 'Hành lang ánh sáng',
    hint: 'Nền tối · Công nghệ',
    fileName: 'Digital Horizon_ Futuristic Light Corridor.png',
    src: '/backgrounds/double/double-light-corridor.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-blue-glass',
    format: 'double',
    label: 'Kính xanh sự kiện',
    hint: 'Nền tối · Hiện đại',
    fileName: 'Futuristic Blue Glass Event Background.png',
    src: '/backgrounds/double/double-blue-glass.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-blue-ribbons',
    format: 'double',
    label: 'Dải sáng xanh số',
    hint: 'Nền tối · Công nghệ',
    fileName: 'Futuristic Blue Horizon with Digital Light Ribbons.png',
    src: '/backgrounds/double/double-blue-ribbons.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-gala-stage',
    format: 'double',
    label: 'Sân khấu Gala ánh xanh',
    hint: 'Nền tối · Gala sự kiện',
    fileName: 'Futuristic Blue Light Gala Stage.png',
    src: '/backgrounds/double/double-gala-stage.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-ribbon-glow',
    format: 'double',
    label: 'Dải lụa ánh sáng xanh',
    hint: 'Nền tối · Mềm mại',
    fileName: 'Futuristic Blue Ribbon Glow.png',
    src: '/backgrounds/double/double-ribbon-glow.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-neon-portal',
    format: 'double',
    label: 'Cổng Gala Neon',
    hint: 'Nền tối · Tương lai',
    fileName: 'Futuristic Neon Gala Portal.png',
    src: '/backgrounds/double/double-neon-portal.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-bday-warm-floral',
    format: 'double',
    label: 'Vòm đất nung & hoa cỏ',
    hint: 'Sinh nhật · Ấm áp Boho',
    fileName: 'Birthday Warm Terracotta Floral Spread.png',
    src: '/backgrounds/double/double-bday-warm-floral.png',
    recommendedTextTheme: 'dark',
  },
  {
    id: 'double-bday-starlight-gala',
    format: 'double',
    label: 'Pháo hoa đêm sao Gala',
    hint: 'Sinh nhật · Nền tối',
    fileName: 'Birthday Starlight Fireworks Gala Spread.png',
    src: '/backgrounds/double/double-bday-starlight-gala.png',
    recommendedTextTheme: 'light',
  },
  {
    id: 'double-bday-pastel-garland',
    format: 'double',
    label: 'Dây cờ giấy Pastel',
    hint: 'Sinh nhật · Tươi sáng',
    fileName: 'Birthday Pastel Paper Garland Spread.png',
    src: '/backgrounds/double/double-bday-pastel-garland.png',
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
