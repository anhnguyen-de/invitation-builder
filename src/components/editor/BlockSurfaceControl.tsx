import { Layers } from 'lucide-react';
import type {
  ContentBlockSurface,
  SurfaceBgType,
  SurfaceOverlayType,
} from '../../types/invitation';
import {
  buildGradientColor,
  DEFAULT_GRADIENT,
  isGradientColor,
} from '../../utils/colorFill';
import { ColorFillPicker } from './ColorFillPicker';
import { ImageUploadControl } from './ImageUploadControl';
import { StrokeControl } from './StrokeControl';

interface BlockSurfaceControlProps {
  idPrefix: string;
  title: string;
  surface: ContentBlockSurface;
  onChange: (next: ContentBlockSurface) => void;
}

export function BlockSurfaceControl({
  idPrefix,
  title,
  surface,
  onChange,
}: BlockSurfaceControlProps) {
  const bgOpacityPct = Math.round(surface.bgOpacity * 100);
  const overlayOpacityPct = Math.round(surface.overlayOpacity * 100);

  const handleBgTypeChange = (bgType: SurfaceBgType) => {
    if (bgType === 'none') {
      onChange({ ...surface, bgType: 'none' });
    } else if (bgType === 'color') {
      onChange({
        ...surface,
        bgType: 'color',
        bgColor: isGradientColor(surface.bgColor)
          ? '#ffffff'
          : surface.bgColor || '#ffffff',
      });
    } else {
      onChange({
        ...surface,
        bgType: 'gradient',
        bgColor: isGradientColor(surface.bgColor)
          ? surface.bgColor
          : buildGradientColor(DEFAULT_GRADIENT),
      });
    }
  };

  const handleOverlayTypeChange = (overlayType: SurfaceOverlayType) => {
    if (overlayType === 'none' || overlayType === 'image') {
      onChange({ ...surface, overlayType });
    } else if (overlayType === 'color') {
      onChange({
        ...surface,
        overlayType: 'color',
        overlayColor: isGradientColor(surface.overlayColor)
          ? '#000000'
          : surface.overlayColor || '#000000',
      });
    } else {
      onChange({
        ...surface,
        overlayType: 'gradient',
        overlayColor: isGradientColor(surface.overlayColor)
          ? surface.overlayColor
          : buildGradientColor(DEFAULT_GRADIENT),
      });
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-3">
      <div className="flex items-center gap-1.5">
        <Layers className="h-3.5 w-3.5 text-stone-500" />
        <p className="text-xs font-semibold text-stone-800">{title}</p>
      </div>

      {/* 1. Block Background (None / Solid / Gradient) */}
      <div className="space-y-2 rounded-md border border-stone-100 bg-stone-50/70 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-700">
            Nền khối
          </span>
          <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
            {(
              [
                { value: 'none', label: 'Không màu' },
                { value: 'color', label: 'Đơn sắc' },
                { value: 'gradient', label: 'Gradient' },
              ] as { value: SurfaceBgType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleBgTypeChange(opt.value)}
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

        {surface.bgType !== 'none' && (
          <div className="space-y-2 pt-1">
            <ColorFillPicker
              id={`${idPrefix}-bg`}
              value={surface.bgColor}
              fallbackSolid="#ffffff"
              onChange={(bgColor) =>
                onChange({
                  ...surface,
                  bgType: isGradientColor(bgColor) ? 'gradient' : 'color',
                  bgColor,
                })
              }
            />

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

      {/* 2. Block Overlay (None / Solid / Gradient / Image) */}
      <div className="space-y-2 rounded-md border border-stone-100 bg-stone-50/70 p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-stone-700">
            Lớp phủ khối
          </span>
          <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5">
            {(
              [
                { value: 'none', label: 'Không màu' },
                { value: 'color', label: 'Đơn sắc' },
                { value: 'gradient', label: 'Gradient' },
                { value: 'image', label: 'Ảnh' },
              ] as { value: SurfaceOverlayType; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleOverlayTypeChange(opt.value)}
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

        {(surface.overlayType === 'color' ||
          surface.overlayType === 'gradient') && (
          <div className="pt-1">
            <ColorFillPicker
              id={`${idPrefix}-overlay`}
              value={surface.overlayColor}
              fallbackSolid="#000000"
              onChange={(overlayColor) =>
                onChange({
                  ...surface,
                  overlayType: isGradientColor(overlayColor)
                    ? 'gradient'
                    : 'color',
                  overlayColor,
                })
              }
            />
          </div>
        )}

        {surface.overlayType === 'image' && (
          <div className="space-y-2 pt-1">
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
            {surface.overlayImage && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-stone-600">
                  <label htmlFor={`${idPrefix}-overlay-scale`}>
                    Kích thước ảnh lớp phủ (Zoom)
                  </label>
                  <span className="font-semibold text-stone-800 tabular-nums">
                    {Math.round((surface.overlayImageScale ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  id={`${idPrefix}-overlay-scale`}
                  type="range"
                  min={50}
                  max={200}
                  step={5}
                  value={Math.round((surface.overlayImageScale ?? 1) * 100)}
                  onChange={(e) =>
                    onChange({
                      ...surface,
                      overlayImageScale: Number(e.target.value) / 100,
                    })
                  }
                  className="h-1.5 w-full accent-stone-900 cursor-pointer"
                />
              </div>
            )}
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

      {/* 3. Block Stroke (None / Solid / Gradient) */}
      <StrokeControl
        idPrefix={`${idPrefix}-stroke`}
        label="Viền khối (Stroke)"
        stroke={surface.stroke}
        onChange={(stroke) => onChange({ ...surface, stroke })}
      />
    </div>
  );
}
