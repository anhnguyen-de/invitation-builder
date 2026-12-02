import type { ContentBlockSurface } from '../../types/invitation';
import { getFillStyle } from '../../utils/colorFill';
import { StrokeFrameSvg } from './StrokeFrameSvg';

export function hasActiveBlockSurface(surface: ContentBlockSurface): boolean {
  if (surface.bgType === 'color' || surface.bgType === 'gradient') return true;
  if (surface.overlayType === 'color' || surface.overlayType === 'gradient') {
    return true;
  }
  if (surface.overlayType === 'image' && surface.overlayImage !== null) {
    return true;
  }
  if (surface.stroke && surface.stroke.type !== 'none') return true;
  return false;
}

interface BlockSurfaceBackdropProps {
  surface: ContentBlockSurface;
}

export function BlockSurfaceBackdrop({ surface }: BlockSurfaceBackdropProps) {
  if (!hasActiveBlockSurface(surface)) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      {/* Layer 1: Block background color / gradient */}
      {(surface.bgType === 'color' || surface.bgType === 'gradient') && (
        <div
          className="absolute inset-0"
          style={getFillStyle(surface.bgColor, surface.bgOpacity)}
        />
      )}

      {/* Layer 2: Block overlay (solid color, gradient, or image) */}
      {(surface.overlayType === 'color' ||
        surface.overlayType === 'gradient') && (
        <div
          className="absolute inset-0"
          style={getFillStyle(surface.overlayColor, surface.overlayOpacity)}
        />
      )}

      {surface.overlayType === 'image' && surface.overlayImage && (
        <img
          src={surface.overlayImage.dataUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            opacity: surface.overlayOpacity,
            transform:
              (surface.overlayImageScale ?? 1) !== 1
                ? `scale(${surface.overlayImageScale})`
                : undefined,
            transformOrigin: 'center center',
          }}
        />
      )}

      {/* Layer 3: Block stroke (solid or gradient) */}
      {surface.stroke && <StrokeFrameSvg stroke={surface.stroke} radius={16} />}
    </div>
  );
}
