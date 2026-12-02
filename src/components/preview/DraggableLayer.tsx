import { useRef, useState, type ReactNode } from 'react';
import type { BlockOffset } from '../../types/invitation';

interface DraggableLayerProps {
  offset: BlockOffset;
  mode: 'preview' | 'export';
  previewScale?: number;
  label?: string;
  className?: string;
  onChangeOffset?: (offset: BlockOffset) => void;
  children: ReactNode;
}

const MAX_X = 240;
const MAX_Y = 340;
const CENTER_SNAP_THRESHOLD = 4;

export function DraggableLayer({
  offset,
  mode,
  previewScale = 1,
  label,
  className = '',
  onChangeOffset,
  children,
}: DraggableLayerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const isInteractive = mode === 'preview' && Boolean(onChangeOffset);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current || !onChangeOffset) return;
    const safeScale = previewScale > 0.05 ? previewScale : 1;
    const dx = Math.round((e.clientX - dragOriginRef.current.clientX) / safeScale);
    const dy = Math.round((e.clientY - dragOriginRef.current.clientY) / safeScale);

    let nextX = Math.max(-MAX_X, Math.min(MAX_X, dragOriginRef.current.startX + dx));
    const nextY = Math.max(-MAX_Y, Math.min(MAX_Y, dragOriginRef.current.startY + dy));

    // Soft snap to X=0 center line for clean alignment
    if (Math.abs(nextX) <= CENTER_SNAP_THRESHOLD) {
      nextX = 0;
    }

    onChangeOffset({ x: nextX, y: nextY });
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOriginRef.current = null;
    setIsDragging(false);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isInteractive || !onChangeOffset) return;
    e.stopPropagation();
    onChangeOffset({ x: 0, y: 0 });
  };

  const transformStyle =
    offset.x !== 0 || offset.y !== 0
      ? { transform: `translate(${offset.x}px, ${offset.y}px)` }
      : undefined;

  if (!isInteractive) {
    return (
      <div className={className} style={transformStyle}>
        {children}
      </div>
    );
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onDoubleClick={handleDoubleClick}
      title={
        label
          ? `Kéo để đổi vị trí "${label}" (Nhấp đúp để đặt lại)`
          : 'Kéo để đổi vị trí (Nhấp đúp để đặt lại)'
      }
      style={transformStyle}
      className={`group relative select-none touch-none rounded transition-shadow ${
        isDragging
          ? 'z-30 cursor-grabbing ring-2 ring-sky-500/80 bg-sky-500/5'
          : 'cursor-grab hover:ring-1 hover:ring-dashed hover:ring-sky-500/70'
      } ${className}`}
    >
      {children}
      {isDragging && (
        <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-stone-900/90 px-1.5 py-0.5 text-[10px] font-medium text-white tabular-nums shadow-xs">
          X: {offset.x}px · Y: {offset.y}px
        </span>
      )}
    </div>
  );
}
