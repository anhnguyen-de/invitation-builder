import { useState } from 'react';
import { Check, AlertCircle, RotateCcw, Image as ImageIcon, Upload } from 'lucide-react';
import {
  DEFAULT_LOGO_HEIGHT,
  type LogoSourceMode,
  type UploadedImage,
} from '../../types/invitation';
import {
  COMPANY_LOGO_PRESETS,
  loadPresetLogo,
  type CompanyLogoPreset,
} from '../../config/companyLogos';
import { ImageUploadControl } from './ImageUploadControl';

interface CompanyLogoSelectorProps {
  id: string;
  logoMode: LogoSourceMode;
  presetLogo: UploadedImage | null;
  customLogo: UploadedImage | null;
  logoHeight: number;
  onChangeLogoMode: (mode: LogoSourceMode) => void;
  onChangePresetLogo: (image: UploadedImage | null) => void;
  onChangeCustomLogo: (image: UploadedImage | null) => void;
  onChangeLogoHeight: (height: number) => void;
}

export function CompanyLogoSelector({
  id,
  logoMode,
  presetLogo,
  customLogo,
  logoHeight,
  onChangeLogoMode,
  onChangePresetLogo,
  onChangeCustomLogo,
  onChangeLogoHeight,
}: CompanyLogoSelectorProps) {
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);
  const [presetError, setPresetError] = useState<string | null>(null);

  const activeImage = logoMode === 'upload' ? customLogo : presetLogo;

  const handleSelectPreset = async (preset: CompanyLogoPreset) => {
    setPresetError(null);
    setLoadingPresetId(preset.id);
    try {
      const loaded = await loadPresetLogo(preset);
      onChangePresetLogo(loaded);
    } catch (err) {
      setPresetError(
        err instanceof Error ? err.message : 'Không thể chọn logo có sẵn.',
      );
    } finally {
      setLoadingPresetId(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Mode switch: Preset GTINX ICT vs Custom Upload */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-stone-100 p-1">
        <button
          type="button"
          onClick={() => onChangeLogoMode('preset')}
          aria-pressed={logoMode === 'preset'}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition cursor-pointer ${
            logoMode === 'preset'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          Logo mặc định
        </button>
        <button
          type="button"
          onClick={() => onChangeLogoMode('upload')}
          aria-pressed={logoMode === 'upload'}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition cursor-pointer ${
            logoMode === 'upload'
              ? 'bg-stone-900 text-white shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Upload className="h-3.5 w-3.5" />
          Tự tải ảnh lên
        </button>
      </div>

      {logoMode === 'preset' ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              Logo GTINX ICT
            </span>
            <span className="text-[11px] text-stone-400">
              Chọn theo màu nền thiệp
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {COMPANY_LOGO_PRESETS.map((preset) => {
              const isSelected = presetLogo?.fileName === preset.fileName;
              const isLoading = loadingPresetId === preset.id;

              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={loadingPresetId !== null}
                  onClick={() => handleSelectPreset(preset)}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col overflow-hidden rounded-lg border text-left transition cursor-pointer disabled:opacity-60 ${
                    isSelected
                      ? 'border-stone-900 ring-1 ring-stone-900'
                      : 'border-stone-200 hover:border-stone-400'
                  }`}
                >
                  <div
                    className={`flex h-12 w-full items-center justify-center px-2.5 py-2 ${
                      preset.previewSurface === 'dark'
                        ? 'bg-stone-900'
                        : 'bg-stone-50'
                    }`}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1 border-t border-stone-100 bg-white px-2 py-1.5">
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-medium text-stone-800">
                        {preset.label}
                      </p>
                      <p className="truncate text-[10px] text-stone-500">
                        {isLoading ? 'Đang tải...' : preset.hint}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-stone-900 text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {presetError && (
            <div
              role="alert"
              className="flex items-start gap-1.5 rounded-md bg-red-50 px-2.5 py-2 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{presetError}</span>
            </div>
          )}
        </div>
      ) : (
        <ImageUploadControl
          id={id}
          image={customLogo}
          onChange={onChangeCustomLogo}
          uploadLabel="Tải logo riêng lên"
          helperText="PNG nền trong suốt, WebP, SVG hoặc JPG"
        />
      )}

      {/* Logo size control (preserves aspect ratio) */}
      {activeImage && (
        <div className="space-y-1.5 rounded-lg border border-stone-200/80 bg-stone-50/70 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="logo-height-slider"
              className="text-xs font-medium text-stone-700"
            >
              Kích thước logo
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-stone-800 tabular-nums">
                {logoHeight} px
              </span>
              {logoHeight !== DEFAULT_LOGO_HEIGHT && (
                <button
                  type="button"
                  onClick={() => onChangeLogoHeight(DEFAULT_LOGO_HEIGHT)}
                  title="Đặt lại kích thước mặc định"
                  className="inline-flex items-center gap-1 rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-600 transition hover:bg-stone-100 cursor-pointer"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  Mặc định
                </button>
              )}
            </div>
          </div>

          <input
            id="logo-height-slider"
            type="range"
            min={40}
            max={150}
            step={2}
            value={logoHeight}
            onChange={(e) => onChangeLogoHeight(Number(e.target.value))}
            className="w-full accent-stone-900 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-stone-400">
            <span>Nhỏ (40px)</span>
            <span>Vừa ({DEFAULT_LOGO_HEIGHT}px)</span>
            <span>Lớn (150px)</span>
          </div>
        </div>
      )}
    </div>
  );
}
