import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Maximize2, Minimize2, Move, Scissors } from 'lucide-react';
import type {
  BlockOffset,
  ExportScale,
  InvitationState,
  MovableBlockKey,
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
}

export function PreviewStage({
  state,
  exportScale,
  scheduleOverflow,
  onScheduleOverflowChange,
  onChangeBlockOffset,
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
      const availableWidth = Math.max(el.clientWidth - (isDesktop ? 40 : 24), 220);
      const maxPreviewHeight = isDesktop
        ? Math.max(window.innerHeight - 210, 420)
        : mobileExpanded
          ? Math.max(window.innerHeight - 190, 420)
          : Math.min(Math.round(window.innerHeight * 0.34), 280);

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
    <div className="flex h-full flex-col">
      {/* Preview header chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-white/80 px-4 py-3 backdrop-blur-xs">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-stone-900">
            Xem trước
          </span>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
            {state.format === 'single' ? 'Thiệp đơn' : 'Thiệp gấp đôi (bản phẳng)'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-stone-500 tabular-nums">
          <span className="hidden sm:inline">
            Xuất PNG {exportScale}×: {artWidth * exportScale} ×{' '}
            {artHeight * exportScale} px
          </span>
          <span className="hidden sm:inline">•</span>
          <span>Tỉ lệ xem {Math.round(scale * 100)}%</span>
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-50 lg:hidden cursor-pointer"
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
        </div>
      </div>

      {/* Double-panel fold direction annotation (editor-only) */}
      {state.format === 'double' && (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-stone-200/80 bg-stone-100/80 px-4 py-2 text-[11px] text-stone-600">
          <span className="font-medium text-stone-800">
            Mặt 1 (Trái): Thông tin thiệp
          </span>
          <span className="inline-flex items-center gap-1 text-stone-500">
            <Scissors className="h-3 w-3" />
            Đường gấp dọc ở giữa (không in khi xuất ảnh)
          </span>
          <span className="font-medium text-stone-800">
            Mặt 2 (Phải): Nội dung chương trình
          </span>
        </div>
      )}

      {/* Overflow warning banner (preview-only) */}
      {state.format === 'double' &&
        state.visibility.schedulePanel &&
        scheduleOverflow && (
          <div className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Lịch trình Mặt 2 đang vượt chiều cao khung. Hãy rút gọn bớt nội dung trước khi xuất thiệp.
            </span>
          </div>
        )}

      {/* Canvas stage */}
      <div
        ref={viewportRef}
        className="flex flex-1 flex-col items-center justify-center overflow-auto p-4 sm:p-6"
      >
        <div
          className="relative rounded-sm shadow-[0_18px_45px_rgba(28,25,23,0.14)] ring-1 ring-stone-900/10"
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
            />
          </div>
        </div>

        <p className="mt-4 inline-flex items-center gap-1.5 text-center text-[11px] text-stone-500">
          <Move className="h-3 w-3 shrink-0" />
          <span>
            Kéo thả trực tiếp từng dòng chữ hoặc logo trên thiệp để chỉnh vị trí theo ảnh nền (nhấp đúp vào dòng để đặt lại).
          </span>
        </p>
      </div>
    </div>
  );
}
