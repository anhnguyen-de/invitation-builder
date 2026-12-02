import type { StrokeSettings, StrokeType } from '../../types/invitation';
import {
  buildGradientColor,
  DEFAULT_GRADIENT,
  isGradientColor,
} from '../../utils/colorFill';
import { ColorFillPicker } from './ColorFillPicker';

interface StrokeControlProps {
  idPrefix: string;
  label?: string;
  stroke: StrokeSettings;
  showInset?: boolean;
  onChange: (next: StrokeSettings) => void;
}

export function StrokeControl({
  idPrefix,
  label = 'Viền (Stroke)',
  stroke,
  showInset = false,
  onChange,
}: StrokeControlProps) {
  const opacityPct = Math.round(stroke.opacity * 100);

  const handleTypeChange = (type: StrokeType) => {
    if (type === 'none') {
      onChange({ ...stroke, type: 'none' });
    } else if (type === 'solid') {
      onChange({
        ...stroke,
        type: 'solid',
        color: isGradientColor(stroke.color) ? '#d4af37' : stroke.color || '#d4af37',
      });
    } else {
      onChange({
        ...stroke,
        type: 'gradient',
        color: isGradientColor(stroke.color)
          ? stroke.color
          : buildGradientColor(DEFAULT_GRADIENT),
      });
    }
  };

  const handleColorChange = (color: string) => {
    onChange({
      ...stroke,
      type: isGradientColor(color) ? 'gradient' : 'solid',
      color,
    });
  };

  return (
    <div className="space-y-2 rounded-md border border-stone-100 bg-stone-50/70 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-stone-700">{label}</span>
        <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
          {(
            [
              { value: 'none', label: 'Không viền' },
              { value: 'solid', label: 'Đơn sắc' },
              { value: 'gradient', label: 'Gradient' },
            ] as { value: StrokeType; label: string }[]
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleTypeChange(opt.value)}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                stroke.type === opt.value
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {stroke.type !== 'none' && (
        <div className="space-y-2 pt-1">
          <ColorFillPicker
            id={`${idPrefix}-stroke`}
            value={stroke.color}
            fallbackSolid="#d4af37"
            onChange={handleColorChange}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-stone-600">
                <label htmlFor={`${idPrefix}-stroke-width`}>Độ dày</label>
                <span className="font-semibold text-stone-800 tabular-nums">
                  {stroke.width}px
                </span>
              </div>
              <input
                id={`${idPrefix}-stroke-width`}
                type="range"
                min={1}
                max={10}
                step={1}
                value={stroke.width}
                onChange={(e) =>
                  onChange({ ...stroke, width: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-stone-900 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-stone-600">
                <label htmlFor={`${idPrefix}-stroke-opacity`}>Opacity</label>
                <span className="font-semibold text-stone-800 tabular-nums">
                  {opacityPct}%
                </span>
              </div>
              <input
                id={`${idPrefix}-stroke-opacity`}
                type="range"
                min={10}
                max={100}
                step={5}
                value={opacityPct}
                onChange={(e) =>
                  onChange({
                    ...stroke,
                    opacity: Number(e.target.value) / 100,
                  })
                }
                className="h-1.5 w-full accent-stone-900 cursor-pointer"
              />
            </div>
          </div>

          {showInset && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-stone-600">
                <label htmlFor={`${idPrefix}-stroke-inset`}>
                  Cách mép thiệp
                </label>
                <span className="font-semibold text-stone-800 tabular-nums">
                  {stroke.inset ?? 16}px
                </span>
              </div>
              <input
                id={`${idPrefix}-stroke-inset`}
                type="range"
                min={0}
                max={48}
                step={2}
                value={stroke.inset ?? 16}
                onChange={(e) =>
                  onChange({ ...stroke, inset: Number(e.target.value) })
                }
                className="h-1.5 w-full accent-stone-900 cursor-pointer"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
