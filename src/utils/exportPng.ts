import { toPng } from 'html-to-image';
import type { ExportScale } from '../types/invitation';
import { preloadInvitationFonts } from '../config/fonts';

async function waitForImages(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      }
      if (typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          // Ignore decode errors on SVGs or already-decoded images
        }
      }
    }),
  );
}

async function waitForFontsAndFrame(): Promise<void> {
  await preloadInvitationFonts();
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export interface ExportPngOptions {
  element: HTMLElement;
  width: number;
  height: number;
  scale: ExportScale;
  fileName: string;
}

export async function exportElementToPng({
  element,
  width,
  height,
  scale,
  fileName,
}: ExportPngOptions): Promise<string> {
  try {
    await waitForFontsAndFrame();
    await waitForImages(element);

    const dataUrl = await toPng(element, {
      width,
      height,
      pixelRatio: scale,
      cacheBust: false,
      skipAutoScale: true,
      style: {
        transform: 'none',
        margin: '0',
      },
    });

    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return dataUrl;
  } catch (err) {
    console.error('PNG export failed:', err);
    throw new Error(
      'Không thể xuất ảnh PNG. Vui lòng kiểm tra lại các ảnh đã tải lên hoặc thử lại.',
    );
  }
}

export function buildExportFileName(
  suffix: 'thiep-don' | 'thiep-gap-doi' | 'mat-1-thong-tin' | 'mat-2-chuong-trinh',
  programTitle?: string,
  defaultPrefix = 'thiep-moi',
): string {
  const slug = (programTitle || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return slug ? `${slug}-${suffix}.png` : `${defaultPrefix}-${suffix}.png`;
}
