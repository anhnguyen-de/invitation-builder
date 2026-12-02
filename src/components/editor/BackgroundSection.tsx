import { useState } from 'react';
import { AlertCircle, Check, RotateCcw } from 'lucide-react';
import type {
  BackgroundFit,
  BackgroundMode,
  BackgroundPosition,
  BackgroundSettings,
  CardFormat,
  ContentBlockSurface,
  TextTheme,
} from '../../types/invitation';
import {
  getBackgroundPresetsForFormat,
  loadPresetBackground,
  type BackgroundPreset,
} from '../../config/sampleBackgrounds';
import { ImageUploadControl } from './ImageUploadControl';
import { BlockSurfaceControl } from './BlockSurfaceControl';
import { ColorFillPicker } from './ColorFillPicker';
import { StrokeControl } from './StrokeControl';

interface BackgroundConfigCardProps {
  idPrefix: string;
  title?: string;
  presetFormat: CardFormat;
  settings: BackgroundSettings;
  onChange: (next: BackgroundSettings) => void;
  onSuggestTextTheme?: (theme: TextTheme) => void;
}

const POSITION_OPTIONS: { value: BackgroundPosition; label: string }[] = [
  { value: 'center', label: 'Chính giữa' },
  { value: 'top', label: 'Canh trên' },
  { value: 'bottom', label: 'Canh dưới' },
  { value: 'left', label: 'Canh trái' },
  { value: 'right', label: 'Canh phải' },
];

function BackgroundConfigCard({
  idPrefix,
  title,
  presetFormat,
  settings,
  onChange,
  onSuggestTextTheme,
}: BackgroundConfigCardProps) {
  const [loadingPresetId, setLoadingPresetId] = useState<string | null>(null);
  const [presetError, setPresetError] = useState<string | null>(null);

  const presets = getBackgroundPresetsForFormat(presetFormat);
  const opacityPercent = Math.round((settings.opacity ?? 1) * 100);
  const scalePercent = Math.round((settings.scale ?? 1) * 100);

  const handleSelectPreset = async (preset: BackgroundPreset) => {
    setPresetError(null);
    setLoadingPresetId(preset.id);
    try {
      const image = await loadPresetBackground(preset);
      onChange({ ...settings, image });
      onSuggestTextTheme?.(preset.recommendedTextTheme);
    } catch (err) {
      setPresetError(
        err instanceof Error ? err.message : 'Không thể chọn ảnh nền mẫu.',
      );
    } finally {
      setLoadingPresetId(null);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-3">
      {title && <p className="text-xs font-semibold text-stone-700">{title}</p>}

      {/* Sample backgrounds for this card format */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
            Background mẫu ({presetFormat === 'double' ? `Thiệp gấp đôi · ${presets.length}` : `Thiệp đơn · ${presets.length}`})
          </span>
          <span className="text-[10px] text-stone-400">Cuộn để xem thêm</span>
        </div>

        <div
          className={`grid max-h-[260px] gap-2 overflow-y-auto pr-1 ${
            presetFormat === 'double' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'
          }`}
        >
          {presets.map((preset) => {
            const isSelected = settings.image?.fileName === preset.fileName;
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
                  className={`relative w-full overflow-hidden bg-stone-100 ${
                    presetFormat === 'double' ? 'aspect-[16/10]' : 'aspect-[4/5]'
                  }`}
                >
                  <img
                    src={preset.src}
                    alt={preset.label}
                    className="h-full w-full object-cover"
                  />
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-stone-900 text-white shadow-xs">
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>
                <div className="border-t border-stone-100 bg-white px-2 py-1.5">
                  <p className="truncate text-[11px] font-medium text-stone-800">
                    {preset.label}
                  </p>
                  <p className="truncate text-[10px] text-stone-500">
                    {isLoading ? 'Đang tải...' : preset.hint}
                  </p>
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

      {/* Custom background upload */}
      <div className="space-y-1.5">
        <span className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
          Hoặc tải ảnh nền riêng
        </span>
        <ImageUploadControl
          id={`${idPrefix}-upload`}
          image={settings.image}
          onChange={(image) => onChange({ ...settings, image })}
          uploadLabel="Tải ảnh nền lên"
          helperText="PNG, JPG, WebP hoặc SVG — giữ nguyên tỉ lệ gốc"
        />
      </div>

      {settings.image && (
        <div className="space-y-2.5 border-t border-stone-100 pt-2.5">
          {/* Background Opacity slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-stone-600">
              <label htmlFor={`${idPrefix}-opacity`}>
                Độ mờ ảnh nền (Opacity)
              </label>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-stone-800 tabular-nums">
                  {opacityPercent}%
                </span>
                {opacityPercent !== 100 && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...settings, opacity: 1 })}
                    title="Đặt lại 100%"
                    className="inline-flex items-center gap-0.5 rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    100%
                  </button>
                )}
              </div>
            </div>
            <input
              id={`${idPrefix}-opacity`}
              type="range"
              min={10}
              max={100}
              step={5}
              value={opacityPercent}
              onChange={(e) =>
                onChange({ ...settings, opacity: Number(e.target.value) / 100 })
              }
              className="h-1.5 w-full accent-stone-900 cursor-pointer"
            />
          </div>

          {/* Background Image Scale (Zoom) slider */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] text-stone-600">
              <label htmlFor={`${idPrefix}-scale`}>
                Kích thước ảnh nền (Zoom)
              </label>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-stone-800 tabular-nums">
                  {scalePercent}%
                </span>
                {scalePercent !== 100 && (
                  <button
                    type="button"
                    onClick={() => onChange({ ...settings, scale: 1 })}
                    title="Đặt lại 100%"
                    className="inline-flex items-center gap-0.5 rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    100%
                  </button>
                )}
              </div>
            </div>
            <input
              id={`${idPrefix}-scale`}
              type="range"
              min={50}
              max={200}
              step={5}
              value={scalePercent}
              onChange={(e) =>
                onChange({ ...settings, scale: Number(e.target.value) / 100 })
              }
              className="h-1.5 w-full accent-stone-900 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor={`${idPrefix}-fit`}
                className="mb-1 block text-[11px] font-medium text-stone-600"
              >
                Chế độ hiển thị
              </label>
              <select
                id={`${idPrefix}-fit`}
                value={settings.fit}
                onChange={(e) =>
                  onChange({ ...settings, fit: e.target.value as BackgroundFit })
                }
                className="w-full rounded-md border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-800 focus:border-stone-900 focus:outline-none"
              >
                <option value="cover">Lấp đầy khung (Cover)</option>
                <option value="contain">Vừa khung (Contain)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-position`}
                className="mb-1 block text-[11px] font-medium text-stone-600"
              >
                Vị trí trọng tâm
              </label>
              <select
                id={`${idPrefix}-position`}
                value={settings.position}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    position: e.target.value as BackgroundPosition,
                  })
                }
                className="w-full rounded-md border border-stone-300 bg-white px-2 py-1.5 text-xs text-stone-800 focus:border-stone-900 focus:outline-none"
              >
                {POSITION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Optional solid/gradient base color for main background */}
      <div className="space-y-2 rounded-md border border-stone-100 bg-stone-50/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-700">
            Màu nền cơ bản (Đơn sắc / Gradient)
          </span>
          {settings.bgFill && (
            <button
              type="button"
              onClick={() => onChange({ ...settings, bgFill: '' })}
              className="inline-flex items-center gap-0.5 rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              Mặc định
            </button>
          )}
        </div>
        <ColorFillPicker
          id={`${idPrefix}-base-fill`}
          value={settings.bgFill}
          fallbackSolid="#faf9f6"
          onChange={(bgFill) => onChange({ ...settings, bgFill })}
        />
      </div>

      {/* Main Background Stroke */}
      <StrokeControl
        idPrefix={`${idPrefix}-card-stroke`}
        label="Viền thiệp (Stroke)"
        stroke={settings.stroke}
        showInset
        onChange={(stroke) => onChange({ ...settings, stroke })}
      />
    </div>
  );
}

interface BackgroundSectionProps {
  format: CardFormat;
  backgroundMode: BackgroundMode;
  sharedBackground: BackgroundSettings;
  panelABackground: BackgroundSettings;
  panelBBackground: BackgroundSettings;
  panelASurface: ContentBlockSurface;
  panelBSurface: ContentBlockSurface;
  textTheme: TextTheme;
  overlayOpacity: number;
  onBackgroundModeChange: (mode: BackgroundMode) => void;
  onSharedBackgroundChange: (settings: BackgroundSettings) => void;
  onPanelABackgroundChange: (settings: BackgroundSettings) => void;
  onPanelBBackgroundChange: (settings: BackgroundSettings) => void;
  onPanelASurfaceChange: (surface: ContentBlockSurface) => void;
  onPanelBSurfaceChange: (surface: ContentBlockSurface) => void;
  onTextThemeChange: (theme: TextTheme) => void;
  onOverlayOpacityChange: (opacity: number) => void;
}

export function BackgroundSection({
  format,
  backgroundMode,
  sharedBackground,
  panelABackground,
  panelBBackground,
  panelASurface,
  panelBSurface,
  textTheme,
  overlayOpacity,
  onBackgroundModeChange,
  onSharedBackgroundChange,
  onPanelABackgroundChange,
  onPanelBBackgroundChange,
  onPanelASurfaceChange,
  onPanelBSurfaceChange,
  onTextThemeChange,
  onOverlayOpacityChange,
}: BackgroundSectionProps) {
  return (
    <div className="space-y-3">
      {format === 'double' && (
        <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-stone-200/70 p-1">
          <button
            type="button"
            onClick={() => onBackgroundModeChange('shared')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              backgroundMode === 'shared'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Dùng chung 2 mặt
          </button>
          <button
            type="button"
            onClick={() => onBackgroundModeChange('separate')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              backgroundMode === 'separate'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Ảnh nền riêng từng mặt
          </button>
        </div>
      )}

      {format === 'single' || backgroundMode === 'shared' ? (
        <BackgroundConfigCard
          idPrefix="shared-bg"
          presetFormat={format}
          settings={sharedBackground}
          onChange={onSharedBackgroundChange}
          onSuggestTextTheme={onTextThemeChange}
        />
      ) : (
        <div className="space-y-2.5">
          <BackgroundConfigCard
            idPrefix="panel-a-bg"
            title="Ảnh nền Mặt 1 (Thông tin thiệp)"
            presetFormat="single"
            settings={panelABackground}
            onChange={onPanelABackgroundChange}
            onSuggestTextTheme={onTextThemeChange}
          />
          <BackgroundConfigCard
            idPrefix="panel-b-bg"
            title="Ảnh nền Mặt 2 (Nội dung chương trình)"
            presetFormat="single"
            settings={panelBBackground}
            onChange={onPanelBBackgroundChange}
          />
        </div>
      )}

      {/* Per-block background & overlay controls for Double-Panel format */}
      {format === 'double' && (
        <div className="space-y-2.5">
          <BlockSurfaceControl
            idPrefix="panel-a-surface"
            title="Khung nền & Lớp phủ — Khối thông tin (Mặt 1)"
            surface={panelASurface}
            onChange={onPanelASurfaceChange}
          />
          <BlockSurfaceControl
            idPrefix="panel-b-surface"
            title="Khung nền & Lớp phủ — Nội dung chương trình (Mặt 2)"
            surface={panelBSurface}
            onChange={onPanelBSurfaceChange}
          />
        </div>
      )}

      {/* Text readability over user-supplied background */}
      <div className="rounded-lg border border-stone-200 bg-white p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-700">
            Màu chữ mặc định trên thiệp
          </span>
          <div className="inline-flex rounded-md border border-stone-200 bg-stone-100 p-0.5">
            <button
              type="button"
              onClick={() => onTextThemeChange('dark')}
              className={`rounded px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                textTheme === 'dark'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Chữ tối
            </button>
            <button
              type="button"
              onClick={() => onTextThemeChange('light')}
              className={`rounded px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                textTheme === 'light'
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Chữ sáng
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-stone-600">
            <label htmlFor="bg-overlay-range">Lớp phủ tăng độ tương phản</label>
            <span className="font-medium tabular-nums">
              {Math.round(overlayOpacity * 100)}%
            </span>
          </div>
          <input
            id="bg-overlay-range"
            type="range"
            min={0}
            max={60}
            step={5}
            value={Math.round(overlayOpacity * 100)}
            onChange={(e) => onOverlayOpacityChange(Number(e.target.value) / 100)}
            className="w-full accent-stone-900 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
