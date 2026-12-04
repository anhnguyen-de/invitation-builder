import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Maximize2, Minimize2, Scissors } from 'lucide-react';
import type {
  BlockOffset,
  ExportScale,
  InvitationState,
  MovableBlockKey,
  PhotoFrameItem,
  StickerItem,
} from '../../types/invitation';
import {
  InvitationArtwork,
  getArtworkDimensions,
} from './InvitationArtwork';

interface PreviewStageProps {
  state: InvitationState;
  exportScale: ExportScale;
  scheduleOverflow: boolean;
  onScheduleOverflowChange: (isOverflowing: boolean) => void;
  onChangeBlockOffset: (key: MovableBlockKey, offset: BlockOffset) => void;
  selectedStickerId: string | null;
  onSelectSticker: (id: string | null) => void;
  onUpdateSticker: (id: string, patch: Partial<StickerItem>) => void;
  onDuplicateSticker: (id: string) => void;
  onDeleteSticker: (id: string) => void;
  selectedPhotoFrameId: string | null;
  onSelectPhotoFrame: (id: string | null) => void;
  onUpdatePhotoFrame: (id: string, patch: Partial<PhotoFrameItem>) => void;
  onDuplicatePhotoFrame: (id: string) => void;
  onDeletePhotoFrame: (id: string) => void;
}

export function PreviewStage({
  state,
  exportScale,
  scheduleOverflow,
  onScheduleOverflowChange,
  onChangeBlockOffset,
  selectedStickerId,
  onSelectSticker,
  onUpdateSticker,
  onDuplicateSticker,
  onDeleteSticker,
  selectedPhotoFrameId,
  onSelectPhotoFrame,
  onUpdatePhotoFrame,
  onDuplicatePhotoFrame,
  onDeletePhotoFrame,
}: PreviewStageProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const { width: artWidth, height: artHeight } = getArtworkDimensions(
    state,
    'full',
  );

  useEffect(() => {
    const updateScale = () => {
      const el = viewportRef.current;
      if (!el) return;
      const isDesktop = window.innerWidth >= 1024;
      const availableWidth = Math.max(el.clientWidth - (isDesktop ? 72 : 28), 220);
      const maxPreviewHeight = isDesktop
        ? Math.max(el.clientHeight - 96, 360)
        : mobileExpanded
          ? Math.max(window.innerHeight - 170, 380)
          : Math.min(Math.round(window.innerHeight * 0.36), 290);

      const scaleX = availableWidth / artWidth;
      const scaleY = maxPreviewHeight / artHeight;
      const nextScale = Math.min(1, scaleX, scaleY);
      setScale(Number(nextScale.toFixed(4)));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (viewportRef.current) observer.observe(viewportRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [artWidth, artHeight, mobileExpanded]);

  const scaledWidth = Math.round(artWidth * scale);
  const scaledHeight = Math.round(artHeight * scale);

  return (
    <div className="studio-canvas-grid relative flex h-full flex-col">
      {/* Subtle floating overflow warning (only when schedule overflows) */}
      {state.format === 'double' &&
        state.visibility.schedulePanel &&
        scheduleOverflow && (
          <div className="absolute top-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-lg border border-amber-300/80 bg-amber-50/95 px-3 py-1.5 text-xs text-amber-900 shadow-sm backdrop-blur-xs">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>Lịch trình Mặt 2 vượt khung — hãy rút gọn bớt nội dung.</span>
          </div>
        )}

      {/* Mobile expand/collapse toggle */}
      <button
        type="button"
        onClick={() => setMobileExpanded((prev) => !prev)}
        className="absolute top-2.5 right-2.5 z-30 inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white/90 px-2 py-1 text-[11px] font-medium text-zinc-700 shadow-xs backdrop-blur-xs hover:bg-white lg:hidden cursor-pointer"
      >
        {mobileExpanded ? (
          <>
            <Minimize2 className="h-3 w-3" />
            Thu gọn
          </>
        ) : (
          <>
            <Maximize2 className="h-3 w-3" />
            Phóng to
          </>
        )}
      </button>

      {/* Main Drafting Viewport */}
      <div
        ref={viewportRef}
        className="studio-scroll flex flex-1 items-center justify-center overflow-auto px-4 py-6 lg:px-8 lg:py-8"
      >
        <div
          className="relative bg-white shadow-[0_14px_44px_rgba(15,23,42,0.13),0_2px_8px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.06]"
          style={{
            width: scaledWidth,
            height: scaledHeight,
          }}
        >
          <div
            style={{
              width: artWidth,
              height: artHeight,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            <InvitationArtwork
              state={state}
              mode="preview"
              renderTarget="full"
              previewScale={scale}
              onScheduleOverflowChange={onScheduleOverflowChange}
              onChangeBlockOffset={onChangeBlockOffset}
              selectedStickerId={selectedStickerId}
              onSelectSticker={onSelectSticker}
              onUpdateSticker={onUpdateSticker}
              onDuplicateSticker={onDuplicateSticker}
              onDeleteSticker={onDeleteSticker}
              selectedPhotoFrameId={selectedPhotoFrameId}
              onSelectPhotoFrame={onSelectPhotoFrame}
              onUpdatePhotoFrame={onUpdatePhotoFrame}
              onDuplicatePhotoFrame={onDuplicatePhotoFrame}
              onDeletePhotoFrame={onDeletePhotoFrame}
            />
          </div>
        </div>
      </div>

      {/* Minimal Floating Bottom Status Pill */}
      <div className="pointer-events-none flex items-center justify-center pb-3">
        <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border border-zinc-200/90 bg-white/90 px-3.5 py-1 text-[11px] text-zinc-500 shadow-xs backdrop-blur-xs tabular-nums">
          <span className="font-medium text-zinc-700">
            {Math.round(scale * 100)}%
          </span>
          <span className="text-zinc-300">·</span>
          <span>
            {artWidth * exportScale} × {artHeight * exportScale} px ({exportScale}×)
          </span>
          {state.format === 'double' && (
            <>
              <span className="hidden text-zinc-300 sm:inline">·</span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                <Scissors className="h-3 w-3 text-zinc-400" />
                Mặt 1 | Mặt 2
              </span>
            </>
          )}
          <span className="hidden text-zinc-300 xl:inline">·</span>
          <span className="hidden text-zinc-400 xl:inline">
            Kéo thả trực tiếp để căn chỉnh
          </span>
        </div>
      </div>
    </div>
  );
}
