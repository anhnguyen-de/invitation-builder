import type {
  BackgroundFit,
  BackgroundMode,
  BackgroundPosition,
  BackgroundSettings,
  CardFormat,
  TextTheme,
} from '../../types/invitation';
import { ImageUploadControl } from './ImageUploadControl';

interface BackgroundConfigCardProps {
  idPrefix: string;
  title?: string;
  settings: BackgroundSettings;
  onChange: (next: BackgroundSettings) => void;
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
  settings,
  onChange,
}: BackgroundConfigCardProps) {
  return (
    <div className="space-y-2.5 rounded-lg border border-stone-200 bg-white p-3">
      {title && <p className="text-xs font-semibold text-stone-700">{title}</p>}
      <ImageUploadControl
        id={`${idPrefix}-upload`}
        image={settings.image}
        onChange={(image) => onChange({ ...settings, image })}
        uploadLabel="Tải ảnh nền lên"
        helperText="PNG, JPG, WebP hoặc SVG — giữ nguyên tỉ lệ gốc"
      />

      {settings.image && (
        <div className="grid grid-cols-2 gap-2 pt-1">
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
      )}
    </div>
  );
}

interface BackgroundSectionProps {
  format: CardFormat;
  backgroundMode: BackgroundMode;
  sharedBackground: BackgroundSettings;
  panelABackground: BackgroundSettings;
  panelBBackground: BackgroundSettings;
  textTheme: TextTheme;
  overlayOpacity: number;
  onBackgroundModeChange: (mode: BackgroundMode) => void;
  onSharedBackgroundChange: (settings: BackgroundSettings) => void;
  onPanelABackgroundChange: (settings: BackgroundSettings) => void;
  onPanelBBackgroundChange: (settings: BackgroundSettings) => void;
  onTextThemeChange: (theme: TextTheme) => void;
  onOverlayOpacityChange: (opacity: number) => void;
}

export function BackgroundSection({
  format,
  backgroundMode,
  sharedBackground,
  panelABackground,
  panelBBackground,
  textTheme,
  overlayOpacity,
  onBackgroundModeChange,
  onSharedBackgroundChange,
  onPanelABackgroundChange,
  onPanelBBackgroundChange,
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
          settings={sharedBackground}
          onChange={onSharedBackgroundChange}
        />
      ) : (
        <div className="space-y-2.5">
          <BackgroundConfigCard
            idPrefix="panel-a-bg"
            title="Ảnh nền Mặt 1 (Thông tin thiệp)"
            settings={panelABackground}
            onChange={onPanelABackgroundChange}
          />
          <BackgroundConfigCard
            idPrefix="panel-b-bg"
            title="Ảnh nền Mặt 2 (Nội dung chương trình)"
            settings={panelBBackground}
            onChange={onPanelBBackgroundChange}
          />
        </div>
      )}

      {/* Text readability over user-supplied background */}
      <div className="rounded-lg border border-stone-200 bg-white p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-stone-700">
            Màu chữ trên thiệp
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
