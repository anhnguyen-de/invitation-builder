import { useRef, useState } from 'react';
import { Copy, ImagePlus, Trash2 } from 'lucide-react';
import {
  PANEL_HEIGHT,
  PANEL_WIDTH,
  type CardFormat,
  type PhotoFrameItem,
  type StickerLayer,
} from '../../types/invitation';
import type { ArtworkRenderTarget } from './InvitationArtwork';

interface PhotoFrameCanvasLayerProps {
  frames: PhotoFrameItem[];
  layer: StickerLayer;
  format: CardFormat;
  mode: 'preview' | 'export';
  renderTarget: ArtworkRenderTarget;
  previewScale?: number;
  selectedFrameId?: string | null;
  onSelectFrame?: (id: string | null) => void;
  onUpdateFrame?: (id: string, patch: Partial<PhotoFrameItem>) => void;
  onDuplicateFrame?: (id: string) => void;
  onDeleteFrame?: (id: string) => void;
}

const MIN_FRAME_WIDTH = 84;
const MAX_FRAME_WIDTH = 480;

const HEART_PATH =
  'M50 88 C47 85 10 59 10 33 C10 18 21.5 9 34 9 C42 9 47.5 13.5 50 19 C52.5 13.5 58 9 66 9 C78.5 9 90 18 90 33 C90 59 53 85 50 88 Z';

function renderFrameVisual(frame: PhotoFrameItem, mode: 'preview' | 'export') {
  const photoTransform = `scale(${frame.photoScale}) translate(${frame.photoOffsetX}%, ${frame.photoOffsetY}%)`;
  const dropShadow = frame.shadow
    ? '0 14px 28px rgba(28, 25, 23, 0.22), 0 4px 10px rgba(28, 25, 23, 0.12)'
    : undefined;

  const emptyPlaceholder = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-stone-200/80 text-stone-500">
      <ImagePlus className="h-6 w-6 opacity-75" />
      {mode === 'preview' && (
        <span className="text-[11px] font-medium">Chưa có ảnh</span>
      )}
    </div>
  );

  if (frame.shape === 'heart') {
    const clipId = `heart-clip-${frame.id}`;
    const strokeW = Math.max(0, Math.min(8, frame.borderWidth * 0.65));
    return (
      <div
        className="relative aspect-square w-full"
        style={{
          filter: frame.shadow
            ? 'drop-shadow(0 10px 16px rgba(28, 25, 23, 0.24))'
            : undefined,
        }}
      >
        <svg viewBox="0 0 100 100" className="block h-full w-full overflow-visible">
          <defs>
            <clipPath id={clipId}>
              <path d={HEART_PATH} />
            </clipPath>
          </defs>
          <path d={HEART_PATH} fill="#e7e5e4" />
          {frame.image ? (
            <g clipPath={`url(#${clipId})`}>
              <g
                transform={`translate(50 50) scale(${frame.photoScale}) translate(${frame.photoOffsetX} ${frame.photoOffsetY}) translate(-50 -50)`}
              >
                <image
                  href={frame.image.dataUrl}
                  x="0"
                  y="0"
                  width="100"
                  height="100"
                  preserveAspectRatio="xMidYMid slice"
                />
              </g>
            </g>
          ) : (
            <g clipPath={`url(#${clipId})`}>
              <rect x="0" y="0" width="100" height="100" fill="#e7e5e4" />
              <text
                x="50"
                y="52"
                textAnchor="middle"
                fontSize="8"
                fill="#78716c"
                fontFamily="sans-serif"
              >
                Chọn ảnh
              </text>
            </g>
          )}
          {strokeW > 0 && (
            <path
              d={HEART_PATH}
              fill="none"
              stroke={frame.borderColor}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
          )}
        </svg>
      </div>
    );
  }

  if (frame.shape === 'polaroid') {
    const padX = Math.max(8, Math.round(frame.width * 0.065));
    const padTop = Math.max(8, Math.round(frame.width * 0.065));
    const padBottom = Math.max(28, Math.round(frame.width * 0.2));
    return (
      <div
        className="w-full rounded-[4px]"
        style={{
          backgroundColor: frame.borderColor || '#ffffff',
          padding: `${padTop}px ${padX}px ${padBottom}px ${padX}px`,
          boxShadow: dropShadow,
        }}
      >
        <div className="relative aspect-square w-full overflow-hidden bg-stone-200">
          {frame.image ? (
            <img
              src={frame.image.dataUrl}
              alt={frame.label}
              draggable={false}
              className="h-full w-full object-cover"
              style={{
                transform: photoTransform,
                transformOrigin: 'center center',
              }}
            />
          ) : (
            emptyPlaceholder
          )}
        </div>
        {frame.caption.trim() && (
          <p
            className="mt-2 truncate text-center text-stone-700"
            style={{
              fontSize: `${Math.max(11, Math.round(frame.width * 0.065))}px`,
              lineHeight: 1.2,
              marginBottom: -Math.round(padBottom * 0.62),
            }}
          >
            {frame.caption}
          </p>
        )}
      </div>
    );
  }

  if (frame.shape === 'double-luxe') {
    const outerStroke = Math.max(1.5, Math.round(frame.borderWidth * 0.55));
    const innerStroke = Math.max(1, Math.round(frame.borderWidth * 0.35));
    return (
      <div
        className="relative aspect-[4/5] w-full rounded-[14px] p-1.5"
        style={{
          border:
            frame.borderWidth > 0
              ? `${outerStroke}px solid ${frame.borderColor}`
              : undefined,
          boxShadow: dropShadow,
          backgroundColor: 'rgba(255,255,255,0.12)',
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden rounded-[9px]"
          style={{
            border:
              frame.borderWidth > 0
                ? `${innerStroke}px solid ${frame.borderColor}`
                : undefined,
          }}
        >
          {frame.image ? (
            <img
              src={frame.image.dataUrl}
              alt={frame.label}
              draggable={false}
              className="h-full w-full object-cover"
              style={{
                transform: photoTransform,
                transformOrigin: 'center center',
              }}
            />
          ) : (
            emptyPlaceholder
          )}
        </div>
      </div>
    );
  }

  // circle | arch | rounded
  const aspectClass = frame.shape === 'circle' ? 'aspect-square' : 'aspect-[4/5]';
  const borderRadius =
    frame.shape === 'circle'
      ? '9999px'
      : frame.shape === 'arch'
        ? '9999px 9999px 14px 14px'
        : '20px';

  return (
    <div
      className={`relative w-full overflow-hidden ${aspectClass}`}
      style={{
        borderRadius,
        border:
          frame.borderWidth > 0
            ? `${frame.borderWidth}px solid ${frame.borderColor}`
            : undefined,
        boxShadow: dropShadow,
      }}
    >
      {frame.image ? (
        <img
          src={frame.image.dataUrl}
          alt={frame.label}
          draggable={false}
          className="h-full w-full object-cover"
          style={{
            transform: photoTransform,
            transformOrigin: 'center center',
          }}
        />
      ) : (
        emptyPlaceholder
      )}
    </div>
  );
}

export function PhotoFrameCanvasLayer({
  frames,
  layer,
  format,
  mode,
  renderTarget,
  previewScale = 1,
  selectedFrameId = null,
  onSelectFrame,
  onUpdateFrame,
  onDuplicateFrame,
  onDeleteFrame,
}: PhotoFrameCanvasLayerProps) {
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

  const layerFrames = frames.filter((f) => {
    if (f.layer !== layer) return false;
    if (mode === 'export' && !f.image) return false;
    return true;
  });

  if (layerFrames.length === 0) return null;

  const isInteractive = mode === 'preview' && Boolean(onUpdateFrame);
  const fullWidth = format === 'double' ? PANEL_WIDTH * 2 : PANEL_WIDTH;
  const xOffsetForTarget = renderTarget === 'panelB' ? -PANEL_WIDTH : 0;

  const handleMovePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    frame: PhotoFrameItem,
  ) => {
    if (!isInteractive) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelectFrame?.(frame.id);
    dragRef.current = {
      id: frame.id,
      clientX: e.clientX,
      clientY: e.clientY,
      startX: frame.x,
      startY: frame.y,
    };
    setDraggingId(frame.id);
  };

  const handleMovePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !onUpdateFrame) return;
    const safeScale = previewScale > 0.05 ? previewScale : 1;
    const dx = Math.round((e.clientX - dragRef.current.clientX) / safeScale);
    const dy = Math.round((e.clientY - dragRef.current.clientY) / safeScale);

    const nextX = Math.max(-120, Math.min(fullWidth + 120, dragRef.current.startX + dx));
    const nextY = Math.max(-120, Math.min(PANEL_HEIGHT + 120, dragRef.current.startY + dy));
    onUpdateFrame(dragRef.current.id, { x: nextX, y: nextY });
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
    frame: PhotoFrameItem,
  ) => {
    if (!isInteractive) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = {
      id: frame.id,
      clientX: e.clientX,
      clientY: e.clientY,
      startWidth: frame.width,
    };
    setResizingId(frame.id);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!resizeRef.current || !onUpdateFrame) return;
    const safeScale = previewScale > 0.05 ? previewScale : 1;
    const dx = (e.clientX - resizeRef.current.clientX) / safeScale;
    const dy = (e.clientY - resizeRef.current.clientY) / safeScale;
    const delta = Math.round((dx + dy) * 0.9);
    const nextWidth = Math.max(
      MIN_FRAME_WIDTH,
      Math.min(MAX_FRAME_WIDTH, resizeRef.current.startWidth + delta),
    );
    onUpdateFrame(resizeRef.current.id, { width: nextWidth });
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
        layer === 'front' ? 'z-[18]' : 'z-[5]'
      }`}
    >
      {layerFrames.map((frame) => {
        const isSelected = isInteractive && selectedFrameId === frame.id;
        const isActive = draggingId === frame.id || resizingId === frame.id;
        const left = frame.x + xOffsetForTarget;

        return (
          <div
            key={frame.id}
            style={{
              position: 'absolute',
              left,
              top: frame.y,
              width: frame.width,
              transform: `translate(-50%, -50%) rotate(${frame.rotation}deg)`,
              transformOrigin: 'center center',
            }}
            onPointerDown={
              isInteractive ? (e) => handleMovePointerDown(e, frame) : undefined
            }
            onPointerMove={isInteractive ? handleMovePointerMove : undefined}
            onPointerUp={isInteractive ? handleMovePointerEnd : undefined}
            onPointerCancel={isInteractive ? handleMovePointerEnd : undefined}
            title={
              isInteractive ? `Kéo để di chuyển "${frame.label}"` : undefined
            }
            className={
              isInteractive
                ? `pointer-events-auto select-none touch-none transition-shadow ${
                    isSelected || isActive
                      ? 'z-30 ring-2 ring-sky-500/90 ring-offset-2 ring-offset-transparent'
                      : 'hover:ring-1 hover:ring-dashed hover:ring-sky-500/70'
                  } ${draggingId === frame.id ? 'cursor-grabbing' : 'cursor-grab'}`
                : 'pointer-events-none select-none'
            }
          >
            {renderFrameVisual(frame, mode)}

            {isSelected && (
              <>
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute -top-9 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-md bg-stone-900/90 px-1.5 py-1 text-white shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onDuplicateFrame?.(frame.id)}
                    title="Nhân đôi khung ảnh"
                    className="rounded p-1 hover:bg-white/20 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFrame?.(frame.id)}
                    title="Xóa khung ảnh"
                    className="rounded p-1 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Kéo để thay đổi kích thước khung ảnh"
                  title="Kéo góc để phóng to / thu nhỏ khung ảnh"
                  onPointerDown={(e) => handleResizePointerDown(e, frame)}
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
