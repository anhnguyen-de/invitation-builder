import type { UploadedImage } from '../types/invitation';

const ACCEPTED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/svg+xml',
  'image/webp',
]);

const ACCEPTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.svg', '.webp'];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const IMAGE_ACCEPT_ATTR = 'image/png,image/jpeg,image/svg+xml,image/webp,.png,.jpg,.jpeg,.svg,.webp';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validateImageFile(file: File): FileValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = ACCEPTED_MIME_TYPES.has(file.type);

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: 'Định dạng tệp không được hỗ trợ. Vui lòng chọn ảnh PNG, JPG, JPEG, WebP hoặc SVG.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Dung lượng ảnh vượt quá 10 MB. Vui lòng chọn tệp nhẹ hơn.',
    };
  }

  return { valid: true };
}

/**
 * Strips script tags and inline event handlers from uploaded SVG text
 * before converting to a safe data URL.
 */
export function sanitizeSvgText(svgText: string): string {
  return svgText
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc dữ liệu ảnh.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc tệp ảnh.'));
    reader.readAsDataURL(file);
  });
}

function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc tệp SVG.'));
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc tệp SVG.'));
    reader.readAsText(file);
  });
}

function loadImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || 300,
        height: img.naturalHeight || 150,
      });
    };
    img.onerror = () => reject(new Error('Tệp ảnh bị lỗi hoặc trình duyệt không thể hiển thị.'));
    img.src = dataUrl;
  });
}

export async function processUploadedImage(file: File): Promise<UploadedImage> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  let dataUrl: string;
  const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

  if (isSvg) {
    const rawSvg = await readAsText(file);
    if (!rawSvg.includes('<svg')) {
      throw new Error('Tệp SVG không hợp lệ.');
    }
    const cleanSvg = sanitizeSvgText(rawSvg);
    const encoded = btoa(unescape(encodeURIComponent(cleanSvg)));
    dataUrl = `data:image/svg+xml;base64,${encoded}`;
  } else {
    dataUrl = await readAsDataUrl(file);
  }

  const { width, height } = await loadImageDimensions(dataUrl);

  return {
    dataUrl,
    fileName: file.name,
    mimeType: file.type || (isSvg ? 'image/svg+xml' : 'image/png'),
    width,
    height,
  };
}
