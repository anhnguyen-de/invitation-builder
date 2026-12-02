import { Type } from 'lucide-react';
import {
  FONT_OPTIONS,
  getFontStack,
  type FontOptionId,
} from '../../config/fonts';

interface FontSelectProps {
  id: string;
  label?: string;
  value: FontOptionId;
  onChange: (font: FontOptionId) => void;
}

const SERIF_FONTS = FONT_OPTIONS.filter((f) => f.category === 'serif');
const SANS_FONTS = FONT_OPTIONS.filter((f) => f.category === 'sans');
const SCRIPT_FONTS = FONT_OPTIONS.filter((f) => f.category === 'script');

export function FontSelect({
  id,
  label = 'Font chữ',
  value,
  onChange,
}: FontSelectProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <label
        htmlFor={id}
        className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-stone-500"
      >
        <Type className="h-3 w-3" />
        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as FontOptionId)}
        style={{ fontFamily: getFontStack(value) }}
        className="max-w-[220px] flex-1 rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-xs text-stone-800 focus:border-stone-900 focus:bg-white focus:outline-none cursor-pointer"
      >
        <optgroup label="Có chân (Serif)">
          {SERIF_FONTS.map((font) => (
            <option key={font.id} value={font.id}>
              {font.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Không chân (Sans-serif)">
          {SANS_FONTS.map((font) => (
            <option key={font.id} value={font.id}>
              {font.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Viết tay / Ký tên (Script)">
          {SCRIPT_FONTS.map((font) => (
            <option key={font.id} value={font.id}>
              {font.label}
            </option>
          ))}
        </optgroup>
      </select>
    </div>
  );
}
