import { Minus, Plus, RotateCcw, Type } from 'lucide-react';
import {
  FONT_OPTIONS,
  getFontStack,
  type FontOptionId,
} from '../../config/fonts';
import type { TextStrokeSettings, TextTheme } from '../../types/invitation';
import { isGradientColor } from '../../utils/colorFill';
import {
  ensureLocalFontEmbedded,
  extractLocalFontFamily,
  toLocalFontId,
} from '../../utils/localFonts';
import {
  extractGoogleFontFamily,
  GOOGLE_VIETNAMESE_FONTS,
  loadGoogleFont,
  toGoogleFontId,
} from '../../utils/googleFonts';
import { useLocalFonts } from '../../context/LocalFontsContext';
import { ColorFillPicker } from './ColorFillPicker';

interface FontAndColorControlProps {
  id: string;
  label?: string;
  font: FontOptionId;
  color: string;
  fontSize: number | null;
  defaultFontSize: number;
  minFontSize?: number;
  maxFontSize?: number;
  textTheme: TextTheme;
  textStroke?: TextStrokeSettings;
  onChangeFont: (font: FontOptionId) => void;
  onChangeColor: (color: string) => void;
  onChangeFontSize: (size: number | null) => void;
  onChangeTextStroke?: (stroke: TextStrokeSettings) => void;
}

const SERIF_FONTS = FONT_OPTIONS.filter((f) => f.category === 'serif');
const SANS_FONTS = FONT_OPTIONS.filter((f) => f.category === 'sans');
const SCRIPT_FONTS = FONT_OPTIONS.filter((f) => f.category === 'script');

export function FontAndColorControl({
  id,
  label = 'Font, Cỡ & Màu',
  font,
  color,
  fontSize,
  defaultFontSize,
  minFontSize = 10,
  maxFontSize = 48,
  textTheme,
  textStroke,
  onChangeFont,
  onChangeColor,
  onChangeFontSize,
  onChangeTextStroke,
}: FontAndColorControlProps) {
  const { localFontFamilies, customGoogleFonts } = useLocalFonts();
  const fallbackSolid = textTheme === 'dark' ? '#1c1917' : '#ffffff';
  const effectiveSize = fontSize ?? defaultFontSize;

  const clampSize = (next: number) =>
    Math.min(maxFontSize, Math.max(minFontSize, Math.round(next)));

  const handleFontSelect = (nextFont: FontOptionId) => {
    onChangeFont(nextFont);
    const localFamily = extractLocalFontFamily(nextFont);
    if (localFamily) {
      void ensureLocalFontEmbedded(localFamily);
      return;
    }
    const googleFamily = extractGoogleFontFamily(nextFont);
    if (googleFamily) {
      void loadGoogleFont(googleFamily);
    }
  };

  return (
    <div className="space-y-2 rounded-lg border border-stone-200/70 bg-stone-50/70 px-2.5 py-2">
      {/* Row 1: Font selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`${id}-font`}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-stone-500"
        >
          <Type className="h-3 w-3" />
          {label}
        </label>

        <select
          id={`${id}-font`}
          value={font}
          onChange={(e) => handleFontSelect(e.target.value as FontOptionId)}
          style={{ fontFamily: getFontStack(font) }}
          className="max-w-[205px] flex-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-xs text-stone-800 focus:border-stone-900 focus:outline-none cursor-pointer"
        >
          <optgroup label="Không chân (Sans-serif)">
            {SANS_FONTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Có chân (Serif)">
            {SERIF_FONTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Viết tay / Ký tên (Script)">
            {SCRIPT_FONTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </optgroup>
          {customGoogleFonts.length > 0 && (
            <optgroup label={`Google Fonts đã thêm (${customGoogleFonts.length})`}>
              {customGoogleFonts.map((family) => (
                <option key={`custom-g-${family}`} value={toGoogleFontId(family)}>
                  {family}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label={`Google Fonts — Tiếng Việt (${GOOGLE_VIETNAMESE_FONTS.length})`}>
            {GOOGLE_VIETNAMESE_FONTS.map((item) => (
              <option key={`g-${item.family}`} value={toGoogleFontId(item.family)}>
                {item.family}
              </option>
            ))}
          </optgroup>
          {localFontFamilies.length > 0 && (
            <optgroup label={`Font trên máy (${localFontFamilies.length})`}>
              {localFontFamilies.map((family) => (
                <option key={family} value={toLocalFontId(family)}>
                  {family}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>

      {/* Row 2: Font size slider + stepper */}
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[11px] text-stone-500">Cỡ chữ</span>
        <input
          id={`${id}-size-range`}
          type="range"
          min={minFontSize}
          max={maxFontSize}
          step={1}
          value={effectiveSize}
          onChange={(e) => onChangeFontSize(clampSize(Number(e.target.value)))}
          aria-label={`Cỡ chữ cho ${label}`}
          className="h-1.5 flex-1 accent-stone-900 cursor-pointer"
        />
        <div className="inline-flex shrink-0 items-center rounded-md border border-stone-200 bg-white">
          <button
            type="button"
            onClick={() => onChangeFontSize(clampSize(effectiveSize - 1))}
            disabled={effectiveSize <= minFontSize}
            aria-label={`Giảm cỡ chữ ${label}`}
            className="px-1.5 py-1 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-11 text-center text-[11px] font-semibold text-stone-800 tabular-nums">
            {effectiveSize}px
          </span>
          <button
            type="button"
            onClick={() => onChangeFontSize(clampSize(effectiveSize + 1))}
            disabled={effectiveSize >= maxFontSize}
            aria-label={`Tăng cỡ chữ ${label}`}
            className="px-1.5 py-1 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        {fontSize !== null && (
          <button
            type="button"
            onClick={() => onChangeFontSize(null)}
            title="Trả về cỡ chữ tự động"
            className="shrink-0 rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            Tự động
          </button>
        )}
      </div>

      {/* Row 3: Solid or Gradient text color */}
      <div className="border-t border-stone-200/60 pt-2 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-stone-500">
            Màu chữ{' '}
            <span className="text-[10px] text-stone-400">
              ({!color ? 'Theo màu chung' : isGradientColor(color) ? 'Gradient' : color})
            </span>
          </span>
          {color && (
            <button
              type="button"
              onClick={() => onChangeColor('')}
              title="Trả về màu mặc định theo nền"
              className="inline-flex items-center gap-1 rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-600 transition hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              Mặc định
            </button>
          )}
        </div>

        <ColorFillPicker
          id={`${id}-text-color`}
          value={color}
          fallbackSolid={fallbackSolid}
          onChange={onChangeColor}
        />
      </div>

      {/* Optional Row 4: Text Stroke */}
      {textStroke && onChangeTextStroke && (
        <div className="border-t border-stone-200/60 pt-2 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-stone-500">Viền chữ (Stroke)</span>
            <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() =>
                  onChangeTextStroke({ ...textStroke, enabled: false })
                }
                className={`rounded px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                  !textStroke.enabled
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Tắt
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeTextStroke({ ...textStroke, enabled: true })
                }
                className={`rounded px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                  textStroke.enabled
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Bật
              </button>
            </div>
          </div>

          {textStroke.enabled && (
            <div className="flex items-center gap-2.5">
              <label className="inline-flex h-6 w-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded border border-stone-300 bg-white">
                <input
                  id={`${id}-text-stroke-color`}
                  type="color"
                  value={textStroke.color}
                  onChange={(e) =>
                    onChangeTextStroke({ ...textStroke, color: e.target.value })
                  }
                  aria-label={`Chọn màu viền chữ cho ${label}`}
                  className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>

              <input
                id={`${id}-text-stroke-width`}
                type="range"
                min={0.5}
                max={3}
                step={0.5}
                value={textStroke.width}
                onChange={(e) =>
                  onChangeTextStroke({
                    ...textStroke,
                    width: Number(e.target.value),
                  })
                }
                aria-label={`Độ dày viền chữ cho ${label}`}
                className="h-1.5 flex-1 accent-stone-900 cursor-pointer"
              />

              <span className="w-10 text-right text-[11px] font-semibold text-stone-700 tabular-nums">
                {textStroke.width}px
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
