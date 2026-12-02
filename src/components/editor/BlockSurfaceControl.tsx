import { Layers } from 'lucide-react';
import type {
  ContentBlockSurface,
  SurfaceBgType,
  SurfaceOverlayType,
} from '../../types/invitation';
import { ImageUploadControl } from './ImageUploadControl';

interface BlockSurfaceControlProps {
  idPrefix: string;
  title: string;
  surface: ContentBlockSurface;
  onChange: (next: ContentBlockSurface) => void;
}

const SURFACE_SWATCHES = [
  { hex: '#ffffff', name: 'Trắng' },
  { hex: '#faf9f6', name: 'Kem nhạt' },
  { hex: '#0b2e1e', name: 'Xanh đậm' },
  { hex: '#1c1917', name: 'Đen than' },
  { hex: '#1e3a5f', name: 'Xanh navy' },
  { hex: '#d4af37', name: 'Vàng kim' },
] as const;

export function BlockSurfaceControl({
  idPrefix,
  title,
  surface,
  onChange,
}: BlockSurfaceControlProps) {
  const bgOpacityPct = Math.round(surface.bgOpacity * 100);
  const overlayOpacityPct = Math.round(surface.overlayOpacity * 100);

  return (
    <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-3">
      <div className="flex items-center gap-1.5">
        <Layers className="h-3.5 w-3.5 text-stone-500" />
        <p className="text-xs font-semibold text-stone-800">{title}</p>
      </div>

      {/* 1. Block Background */}
      <div className="space-y-2 rounded-md border border-stone-100 bg-stone-50/70 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-700">
            Nền khối
          </span>
          <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
            {(
              [
                { value: 'none', label: 'Không màu' },
                { value: 'color', label: 'Trơn có màu' },
              ] as { value: SurfaceBgType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...surface, bgType: opt.value })}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                  surface.bgType === opt.value
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {surface.bgType === 'color' && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {SURFACE_SWATCHES.map((s) => (
                  <button
                    key={s.hex}
                    type="button"
                    title={s.name}
                    onClick={() => onChange({ ...surface, bgColor: s.hex })}
                    className={`h-4 w-4 rounded-full border transition cursor-pointer ${
                      surface.bgColor.toLowerCase() === s.hex.toLowerCase()
                        ? 'scale-110 border-stone-900 ring-2 ring-stone-900/25'
                        : 'border-stone-300 hover:scale-110'
                    }`}
                    style={{ backgroundColor: s.hex }}
                  />
                ))}
              </div>
              <label className="inline-flex h-6 w-7 cursor-pointer items-center justify-center overflow-hidden rounded border border-stone-300 bg-white">
                <input
                  id={`${idPrefix}-bg-color`}
                  type="color"
                  value={surface.bgColor}
                  onChange={(e) =>
                    onChange({ ...surface, bgColor: e.target.value })
                  }
                  aria-label={`Chọn màu nền cho ${title}`}
                  className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-stone-600">
                <label htmlFor={`${idPrefix}-bg-opacity`}>
                  Độ mờ nền khối (Opacity)
                </label>
                <span className="font-semibold text-stone-800 tabular-nums">
                  {bgOpacityPct}%
                </span>
              </div>
              <input
                id={`${idPrefix}-bg-opacity`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={bgOpacityPct}
                onChange={(e) =>
                  onChange({
                    ...surface,
                    bgOpacity: Number(e.target.value) / 100,
                  })
                }
                className="h-1.5 w-full accent-stone-900 cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. Block Overlay */}
      <div className="space-y-2 rounded-md border border-stone-100 bg-stone-50/70 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-700">
            Lớp phủ khối
          </span>
          <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
            {(
              [
                { value: 'none', label: 'Không màu' },
                { value: 'color', label: 'Trơn có màu' },
                { value: 'image', label: 'Hình ảnh' },
              ] as { value: SurfaceOverlayType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange({ ...surface, overlayType: opt.value })}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                  surface.overlayType === opt.value
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {surface.overlayType === 'color' && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {SURFACE_SWATCHES.map((s) => (
                  <button
                    key={s.hex}
                    type="button"
                    title={s.name}
                    onClick={() =>
                      onChange({ ...surface, overlayColor: s.hex })
                    }
                    className={`h-4 w-4 rounded-full border transition cursor-pointer ${
                      surface.overlayColor.toLowerCase() === s.hex.toLowerCase()
                        ? 'scale-110 border-stone-900 ring-2 ring-stone-900/25'
                        : 'border-stone-300 hover:scale-110'
                    }`}
                    style={{ backgroundColor: s.hex }}
                  />
                ))}
              </div>
              <label className="inline-flex h-6 w-7 cursor-pointer items-center justify-center overflow-hidden rounded border border-stone-300 bg-white">
                <input
                  id={`${idPrefix}-overlay-color`}
                  type="color"
                  value={surface.overlayColor}
                  onChange={(e) =>
                    onChange({ ...surface, overlayColor: e.target.value })
                  }
                  aria-label={`Chọn màu lớp phủ cho ${title}`}
                  className="h-8 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </label>
            </div>
          </div>
        )}

        {surface.overlayType === 'image' && (
          <div className="pt-1">
            <ImageUploadControl
              id={`${idPrefix}-overlay-image`}
              image={surface.overlayImage}
              onChange={(overlayImage) =>
                onChange({ ...surface, overlayImage })
              }
              uploadLabel="Tải ảnh lớp phủ lên"
              helperText="PNG, JPG, WebP hoặc SVG"
              previewHeightClass="h-14"
            />
          </div>
        )}

        {surface.overlayType !== 'none' && (
          <div className="space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[11px] text-stone-600">
              <label htmlFor={`${idPrefix}-overlay-opacity`}>
                Độ mờ lớp phủ (Opacity)
              </label>
              <span className="font-semibold text-stone-800 tabular-nums">
                {overlayOpacityPct}%
              </span>
            </div>
            <input
              id={`${idPrefix}-overlay-opacity`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={overlayOpacityPct}
              onChange={(e) =>
                onChange({
                  ...surface,
                  overlayOpacity: Number(e.target.value) / 100,
                })
              }
              className="h-1.5 w-full accent-stone-900 cursor-pointer"
            />
          </div>
        )}
      </div>
    </div>
  );
}
