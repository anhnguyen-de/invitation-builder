import { RotateCcw, Type } from 'lucide-react';
import {
  FONT_OPTIONS,
  getFontStack,
  type FontOptionId,
} from '../../config/fonts';
import type { TextTheme } from '../../types/invitation';

interface FontAndColorControlProps {
  id: string;
  label?: string;
  font: FontOptionId;
  color: string;
  textTheme: TextTheme;
  onChangeFont: (font: FontOptionId) => void;
  onChangeColor: (color: string) => void;
}

const SERIF_FONTS = FONT_OPTIONS.filter((f) => f.category === 'serif');
const SANS_FONTS = FONT_OPTIONS.filter((f) => f.category === 'sans');
const SCRIPT_FONTS = FONT_OPTIONS.filter((f) => f.category === 'script');

const QUICK_SWATCHES = [
  { hex: '#1c1917', name: 'Đen than' },
  { hex: '#ffffff', name: 'Trắng' },
  { hex: '#b8860b', name: 'Vàng đồng' },
  { hex: '#d4af37', name: 'Vàng kim' },
  { hex: '#1e3a5f', name: 'Xanh navy' },
  { hex: '#8b1e2d', name: 'Đỏ đô' },
] as const;

export function FontAndColorControl({
  id,
  label = 'Font & Màu',
  font,
  color,
  textTheme,
  onChangeFont,
  onChangeColor,
}: FontAndColorControlProps) {
  const effectiveColor = color || (textTheme === 'dark' ? '#1c1917' : '#ffffff');

  return (
    <div className="space-y-1.5 rounded-lg border border-stone-200/70 bg-stone-50/70 px-2.5 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={`${id}-font`}
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-stone-500"
        >
          <Type className="h-3 w-3" />
          {label}
        </label>

        <div className="flex flex-1 items-center justify-end gap-1.5 min-w-[190px]">
          <select
            id={`${id}-font`}
            value={font}
            onChange={(e) => onChangeFont(e.target.value as FontOptionId)}
            style={{ fontFamily: getFontStack(font) }}
            className="max-w-[170px] flex-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-xs text-stone-800 focus:border-stone-900 focus:outline-none cursor-pointer"
          >
            <optgroup label="Có chân (Serif)">
              {SERIF_FONTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Không chân (Sans-serif)">
              {SANS_FONTS.map((item) => (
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

          <label
            title="Chọn màu chữ tùy chỉnh"
            className="relative inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-stone-300 bg-white shadow-2xs"
          >
            <input
              id={`${id}-color`}
              type="color"
              value={effectiveColor}
              onChange={(e) => onChangeColor(e.target.value)}
              aria-label={`Chọn màu chữ cho ${label}`}
              className="h-9 w-9 cursor-pointer border-0 bg-transparent p-0"
            />
          </label>

          {color && (
            <button
              type="button"
              onClick={() => onChangeColor('')}
              title="Trả về màu mặc định theo nền"
              aria-label={`Đặt lại màu mặc định cho ${label}`}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Quick corporate color swatches */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {QUICK_SWATCHES.map((swatch) => {
            const isSelected =
              color.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                title={swatch.name}
                aria-label={`Chọn màu ${swatch.name}`}
                onClick={() => onChangeColor(swatch.hex)}
                className={`h-4 w-4 rounded-full border transition cursor-pointer ${
                  isSelected
                    ? 'scale-110 border-stone-900 ring-2 ring-stone-900/30'
                    : 'border-stone-300 hover:scale-110'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

        <span className="text-[10px] text-stone-400 tabular-nums uppercase">
          {color ? color : 'Theo màu chung'}
        </span>
      </div>
    </div>
  );
}
