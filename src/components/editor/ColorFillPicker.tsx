import {
  buildGradientColor,
  DEFAULT_GRADIENT,
  GRADIENT_PRESETS,
  isGradientColor,
  parseGradientColor,
  SOLID_SWATCHES,
} from '../../utils/colorFill';

interface ColorFillPickerProps {
  id: string;
  value: string;
  fallbackSolid?: string;
  onChange: (value: string) => void;
}

const ANGLE_OPTIONS = [
  { value: 0, label: '0° (Lên)' },
  { value: 45, label: '45° (Chéo lên)' },
  { value: 90, label: '90° (Ngang)' },
  { value: 135, label: '135° (Chéo xuống)' },
  { value: 180, label: '180° (Xuống)' },
];

export function ColorFillPicker({
  id,
  value,
  fallbackSolid = '#1c1917',
  onChange,
}: ColorFillPickerProps) {
  const isGrad = isGradientColor(value);
  const parsed = isGrad ? parseGradientColor(value) : DEFAULT_GRADIENT;
  const solidHex = !isGrad && value ? value : fallbackSolid;

  const switchToSolid = () => {
    onChange(isGrad ? parsed.startColor : solidHex);
  };

  const switchToGradient = () => {
    if (isGrad) return;
    onChange(
      buildGradientColor({
        angle: 135,
        startColor: solidHex,
        endColor: DEFAULT_GRADIENT.endColor,
      }),
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
          <button
            type="button"
            onClick={switchToSolid}
            className={`rounded px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
              !isGrad
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Đơn sắc
          </button>
          <button
            type="button"
            onClick={switchToGradient}
            className={`rounded px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
              isGrad
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Gradient
          </button>
        </div>

        {!isGrad && (
          <label
            title="Chọn màu tùy chỉnh"
            className="inline-flex h-6 w-7 cursor-pointer items-center justify-center overflow-hidden rounded border border-stone-300 bg-white"
          >
            <input
              id={`${id}-solid`}
              type="color"
              value={solidHex}
              onChange={(e) => onChange(e.target.value)}
              className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
            />
          </label>
        )}
      </div>

      {!isGrad ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {SOLID_SWATCHES.map((s) => (
            <button
              key={s.hex}
              type="button"
              title={s.name}
              onClick={() => onChange(s.hex)}
              className={`h-4 w-4 rounded-full border transition cursor-pointer ${
                value.toLowerCase() === s.hex.toLowerCase()
                  ? 'scale-110 border-stone-900 ring-2 ring-stone-900/25'
                  : 'border-stone-300 hover:scale-110'
              }`}
              style={{ backgroundColor: s.hex }}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {/* Quick gradient presets */}
          <div className="flex flex-wrap items-center gap-1.5">
            {GRADIENT_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                title={preset.name}
                onClick={() => onChange(preset.value)}
                className={`h-4 w-6 rounded-full border transition cursor-pointer ${
                  value === preset.value
                    ? 'scale-110 border-stone-900 ring-2 ring-stone-900/25'
                    : 'border-stone-300 hover:scale-110'
                }`}
                style={{ backgroundImage: preset.value }}
              />
            ))}
          </div>

          {/* Custom 2-stop gradient controls */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1 text-[10px] text-stone-600">
              <span>Màu 1</span>
              <span className="inline-flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded border border-stone-300 bg-white">
                <input
                  id={`${id}-grad-1`}
                  type="color"
                  value={parsed.startColor}
                  onChange={(e) =>
                    onChange(
                      buildGradientColor({
                        ...parsed,
                        startColor: e.target.value,
                      }),
                    )
                  }
                  className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </span>
            </label>

            <label className="inline-flex items-center gap-1 text-[10px] text-stone-600">
              <span>Màu 2</span>
              <span className="inline-flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded border border-stone-300 bg-white">
                <input
                  id={`${id}-grad-2`}
                  type="color"
                  value={parsed.endColor}
                  onChange={(e) =>
                    onChange(
                      buildGradientColor({
                        ...parsed,
                        endColor: e.target.value,
                      }),
                    )
                  }
                  className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </span>
            </label>

            <select
              id={`${id}-grad-angle`}
              value={parsed.angle}
              onChange={(e) =>
                onChange(
                  buildGradientColor({
                    ...parsed,
                    angle: Number(e.target.value),
                  }),
                )
              }
              className="rounded border border-stone-200 bg-white px-1.5 py-1 text-[10px] text-stone-700 focus:border-stone-900 focus:outline-none cursor-pointer"
            >
              {ANGLE_OPTIONS.map((opt) => (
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
