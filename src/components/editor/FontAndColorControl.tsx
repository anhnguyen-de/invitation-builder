import { Minus, Plus, RotateCcw, Type } from 'lucide-react';
import {
  FONT_OPTIONS,
  getFontStack,
  type FontOptionId,
} from '../../config/fonts';
import type { TextTheme } from '../../types/invitation';
import { isGradientColor } from '../../utils/colorFill';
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
  onChangeFont: (font: FontOptionId) => void;
  onChangeColor: (color: string) => void;
  onChangeFontSize: (size: number | null) => void;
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
  onChangeFont,
  onChangeColor,
  onChangeFontSize,
}: FontAndColorControlProps) {
  const fallbackSolid = textTheme === 'dark' ? '#1c1917' : '#ffffff';
  const effectiveSize = fontSize ?? defaultFontSize;

  const clampSize = (next: number) =>
    Math.min(maxFontSize, Math.max(minFontSize, Math.round(next)));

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
          onChange={(e) => onChangeFont(e.target.value as FontOptionId)}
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
    </div>
  );
}
