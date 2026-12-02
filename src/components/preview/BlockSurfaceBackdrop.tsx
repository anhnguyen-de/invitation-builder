import type { ContentBlockSurface } from '../../types/invitation';

export function hasActiveBlockSurface(surface: ContentBlockSurface): boolean {
  if (surface.bgType === 'color') return true;
  if (surface.overlayType === 'color') return true;
  if (surface.overlayType === 'image' && surface.overlayImage !== null) {
    return true;
  }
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
      {/* Layer 1: Block background color */}
      {surface.bgType === 'color' && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: surface.bgColor,
            opacity: surface.bgOpacity,
          }}
        />
      )}

      {/* Layer 2: Block overlay (solid color or image) */}
      {surface.overlayType === 'color' && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: surface.overlayColor,
            opacity: surface.overlayOpacity,
          }}
        />
      )}

      {surface.overlayType === 'image' && surface.overlayImage && (
        <img
          src={surface.overlayImage.dataUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            opacity: surface.overlayOpacity,
          }}
        />
      )}
    </div>
  );
}
