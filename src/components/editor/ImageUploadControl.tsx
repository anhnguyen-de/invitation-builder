import { useRef, useState } from 'react';
import { Upload, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import type { UploadedImage } from '../../types/invitation';
import { IMAGE_ACCEPT_ATTR, processUploadedImage } from '../../utils/imageUpload';

interface ImageUploadControlProps {
  id: string;
  image: UploadedImage | null;
  onChange: (image: UploadedImage | null) => void;
  uploadLabel?: string;
  helperText?: string;
  previewHeightClass?: string;
}

export function ImageUploadControl({
  id,
  image,
  onChange,
  uploadLabel = 'Tải ảnh lên',
  helperText = 'Hỗ trợ PNG, JPG, JPEG, WebP, SVG (tối đa 10 MB)',
  previewHeightClass = 'h-20',
}: ImageUploadControlProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again triggers onChange
    e.target.value = '';
    if (!file) return;

    setError(null);
    setIsLoading(true);
    try {
      const uploaded = await processUploadedImage(file);
      onChange(uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải ảnh lên.');
    } finally {
      setIsLoading(false);
    }
  };

  const triggerPicker = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_ACCEPT_ATTR}
        onChange={handleFileChange}
        className="hidden"
      />

      {!image ? (
        <button
          type="button"
          onClick={triggerPicker}
          disabled={isLoading}
          className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-stone-300 bg-stone-50 px-3 py-4 text-center transition hover:border-stone-400 hover:bg-stone-100/80 disabled:opacity-60 cursor-pointer"
        >
          <Upload className="h-4 w-4 text-stone-500" />
          <span className="text-xs font-medium text-stone-800">
            {isLoading ? 'Đang xử lý ảnh...' : uploadLabel}
          </span>
          <span className="text-[11px] text-stone-500">{helperText}</span>
        </button>
      ) : (
        <div className="rounded-lg border border-stone-200 bg-stone-50 p-2.5">
          <div className="flex items-center gap-3">
            <div
              className={`flex ${previewHeightClass} w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-stone-200 bg-white p-1`}
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #f3f4f6 25%, transparent 25%), linear-gradient(-45deg, #f3f4f6 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f3f4f6 75%), linear-gradient(-45deg, transparent 75%, #f3f4f6 75%)',
                backgroundSize: '12px 12px',
                backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
              }}
            >
              <img
                src={image.dataUrl}
                alt={image.fileName}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="truncate text-xs font-medium text-stone-800" title={image.fileName}>
                {image.fileName}
              </p>
              <p className="text-[11px] text-stone-500">
                {image.width} × {image.height} px
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={triggerPicker}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  Thay ảnh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    onChange(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Xóa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-1.5 rounded-md bg-red-50 px-2.5 py-2 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
