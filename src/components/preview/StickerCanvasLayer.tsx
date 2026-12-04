import { useRef, useState } from 'react';
import { Copy, FlipHorizontal2, Trash2 } from 'lucide-react';
import {
  PANEL_HEIGHT,
  PANEL_WIDTH,
  type CardFormat,
  type StickerItem,
  type StickerLayer,
} from '../../types/invitation';
import type { ArtworkRenderTarget } from './InvitationArtwork';

interface StickerCanvasLayerProps {
  stickers: StickerItem[];
  layer: StickerLayer;
  format: CardFormat;
  mode: 'preview' | 'export';
  renderTarget: ArtworkRenderTarget;
  previewScale?: number;
  selectedStickerId?: string | null;
  onSelectSticker?: (id: string | null) => void;
  onUpdateSticker?: (id: string, patch: Partial<StickerItem>) => void;
  onDuplicateSticker?: (id: string) => void;
  onDeleteSticker?: (id: string) => void;
}

const MIN_STICKER_WIDTH = 36;
const MAX_STICKER_WIDTH = 520;

export function StickerCanvasLayer({
  stickers,
  layer,
  format,
  mode,
  renderTarget,
  previewScale = 1,
  selectedStickerId = null,
  onSelectSticker,
  onUpdateSticker,
  onDuplicateSticker,
  onDeleteSticker,
}: StickerCanvasLayerProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [resizingId, setResizingId] = useState<string | null>(null);

  const dragRef = useRef<{
    id: string;
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const resizeRef = useRef<{
    id: string;
    clientX: number;
    clientY: number;
    startWidth: number;
  } | null>(null);

  const layerStickers = stickers.filter((s) => s.layer === layer);
  if (layerStickers.length === 0) return null;

  const isInteractive = mode === 'preview' && Boolean(onUpdateSticker);
  const fullWidth = format === 'double' ? PANEL_WIDTH * 2 : PANEL_WIDTH;
  const xOffsetForTarget = renderTarget === 'panelB' ? -PANEL_WIDTH : 0;

  const handleMovePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    sticker: StickerItem,
  ) => {
    if (!isInteractive) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelectSticker?.(sticker.id);
    dragRef.current = {
      id: sticker.id,
      clientX: e.clientX,
      clientY: e.clientY,
      startX: sticker.x,
      startY: sticker.y,
    };
    setDraggingId(sticker.id);
  };

  const handleMovePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !onUpdateSticker) return;
    const safeScale = previewScale > 0.05 ? previewScale : 1;
    const dx = Math.round((e.clientX - dragRef.current.clientX) / safeScale);
    const dy = Math.round((e.clientY - dragRef.current.clientY) / safeScale);

    const nextX = Math.max(-120, Math.min(fullWidth + 120, dragRef.current.startX + dx));
    const nextY = Math.max(-120, Math.min(PANEL_HEIGHT + 120, dragRef.current.startY + dy));
    onUpdateSticker(dragRef.current.id, { x: nextX, y: nextY });
  };

  const handleMovePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setDraggingId(null);
  };

  const handleResizePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    sticker: StickerItem,
  ) => {
    if (!isInteractive) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      id: sticker.id,
      clientX: e.clientX,
      clientY: e.clientY,
      startWidth: sticker.width,
    };
    setResizingId(sticker.id);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!resizeRef.current || !onUpdateSticker) return;
    const safeScale = previewScale > 0.05 ? previewScale : 1;
    const dx = (e.clientX - resizeRef.current.clientX) / safeScale;
    const dy = (e.clientY - resizeRef.current.clientY) / safeScale;
    const delta = Math.round((dx + dy) * 0.9);
    const nextWidth = Math.max(
      MIN_STICKER_WIDTH,
      Math.min(MAX_STICKER_WIDTH, resizeRef.current.startWidth + delta),
    );
    onUpdateSticker(resizeRef.current.id, { width: nextWidth });
  };

  const handleResizePointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!resizeRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resizeRef.current = null;
    setResizingId(null);
  };

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        layer === 'front' ? 'z-20' : 'z-[6]'
      }`}
    >
      {layerStickers.map((sticker) => {
        const isSelected = isInteractive && selectedStickerId === sticker.id;
        const isActive = draggingId === sticker.id || resizingId === sticker.id;
        const left = sticker.x + xOffsetForTarget;

        return (
          <div
            key={sticker.id}
            style={{
              position: 'absolute',
              left,
              top: sticker.y,
              width: sticker.width,
              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
              transformOrigin: 'center center',
            }}
            onPointerDown={
              isInteractive ? (e) => handleMovePointerDown(e, sticker) : undefined
            }
            onPointerMove={isInteractive ? handleMovePointerMove : undefined}
            onPointerUp={isInteractive ? handleMovePointerEnd : undefined}
            onPointerCancel={isInteractive ? handleMovePointerEnd : undefined}
            title={
              isInteractive
                ? `Kéo để di chuyển "${sticker.label}"`
                : undefined
            }
            className={
              isInteractive
                ? `pointer-events-auto select-none touch-none rounded transition-shadow ${
                    isSelected || isActive
                      ? 'z-30 ring-2 ring-sky-500/90'
                      : 'hover:ring-1 hover:ring-dashed hover:ring-sky-500/70'
                  } ${draggingId === sticker.id ? 'cursor-grabbing' : 'cursor-grab'}`
                : 'pointer-events-none select-none'
            }
          >
            <img
              src={sticker.src}
              alt={sticker.label}
              draggable={false}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                opacity: sticker.opacity,
                transform: sticker.flipX ? 'scaleX(-1)' : undefined,
              }}
            />

            {/* Preview-only selection toolbar & resize handle */}
            {isSelected && (
              <>
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-md bg-stone-900/90 px-1.5 py-1 text-white shadow-md"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSticker?.(sticker.id, { flipX: !sticker.flipX })
                    }
                    title="Lật ngang"
                    className="rounded p-1 hover:bg-white/20 cursor-pointer"
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSticker?.(sticker.id)}
                    title="Nhân đôi"
                    className="rounded p-1 hover:bg-white/20 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSticker?.(sticker.id)}
                    title="Xóa sticker"
                    className="rounded p-1 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Kéo để thay đổi kích thước"
                  title="Kéo góc để phóng to / thu nhỏ"
                  onPointerDown={(e) => handleResizePointerDown(e, sticker)}
                  onPointerMove={handleResizePointerMove}
                  onPointerUp={handleResizePointerEnd}
                  onPointerCancel={handleResizePointerEnd}
                  className="absolute -right-2 -bottom-2 h-4 w-4 rounded-full border-2 border-white bg-sky-500 shadow-sm cursor-nwse-resize"
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
