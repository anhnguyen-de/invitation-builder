import { useEffect, useRef } from 'react';
import type {
  BackgroundSettings,
  BlockOffset,
  InvitationState,
  MovableBlockKey,
} from '../../types/invitation';
import {
  FIXED_SCHEDULE_HEADING,
  PANEL_HEIGHT,
  PANEL_WIDTH,
} from '../../types/invitation';
import { getFontStack } from '../../config/fonts';
import { getTextColorStyle } from '../../utils/colorFill';
import { PanelBackgroundLayer } from './PanelBackgroundLayer';
import { DraggableLayer } from './DraggableLayer';
import {
  BlockSurfaceBackdrop,
  hasActiveBlockSurface,
} from './BlockSurfaceBackdrop';

interface SchedulePanelProps {
  state: InvitationState;
  background: BackgroundSettings | null;
  spreadHalf?: 'left' | 'right';
  mode: 'preview' | 'export';
  previewScale?: number;
  onOverflowChange?: (isOverflowing: boolean) => void;
  onChangeBlockOffset?: (key: MovableBlockKey, offset: BlockOffset) => void;
}

export function SchedulePanel({
  state,
  background,
  spreadHalf,
  mode,
  previewScale = 1,
  onOverflowChange,
  onChangeBlockOffset,
}: SchedulePanelProps) {
  const isPreview = mode === 'preview';
  const isDarkText = state.textTheme === 'dark';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const primaryText = isDarkText ? 'text-stone-900' : 'text-white';
  const secondaryText = isDarkText ? 'text-stone-700' : 'text-stone-200';
  const dividerColor = isDarkText ? 'border-stone-900/15' : 'border-white/20';
  const placeholderClass = isDarkText
    ? 'border-stone-400/60 text-stone-400 bg-stone-900/[0.03]'
    : 'border-white/40 text-white/60 bg-white/10';

  const rowsToRender = isPreview
    ? state.scheduleItems
    : state.scheduleItems.filter(
        (row) => row.time.trim().length > 0 || row.activity.trim().length > 0,
      );

  // Adapt spacing slightly when there are many items so readability stays high
  const isDense = rowsToRender.length >= 9;

  useEffect(() => {
    if (!isPreview || !onOverflowChange) return;

    if (!state.visibility.schedulePanel) {
      onOverflowChange(false);
      return;
    }

    const checkOverflow = () => {
      const container = containerRef.current;
      const content = contentRef.current;
      if (!container || !content) return;
      const overflowing = content.scrollHeight > container.clientHeight + 2;
      onOverflowChange(overflowing);
    };

    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    if (contentRef.current) observer.observe(contentRef.current);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [
    isPreview,
    onOverflowChange,
    state.visibility.schedulePanel,
    state.scheduleItems,
  ]);

  return (
    <div
      className="relative shrink-0 overflow-hidden invitation-font-sans"
      style={{ width: PANEL_WIDTH, height: PANEL_HEIGHT }}
    >
      {background && (
        <PanelBackgroundLayer
          settings={background}
          textTheme={state.textTheme}
          overlayOpacity={state.overlayOpacity}
          spreadHalf={spreadHalf}
        />
      )}

      {state.visibility.schedulePanel && (
        <div
          ref={containerRef}
          className="relative z-10 flex h-full w-full flex-col px-9 py-10"
        >
          <DraggableLayer
            offset={state.offsets.schedulePanel}
            mode={mode}
            previewScale={previewScale}
            label={FIXED_SCHEDULE_HEADING}
            onChangeOffset={
              onChangeBlockOffset
                ? (offset) => onChangeBlockOffset('schedulePanel', offset)
                : undefined
            }
            className="w-full"
          >
            <div
              ref={contentRef}
              className={`relative flex flex-col ${
                hasActiveBlockSurface(state.panelBSurface)
                  ? 'rounded-2xl px-7 py-7'
                  : 'px-2 py-2'
              }`}
            >
              {hasActiveBlockSurface(state.panelBSurface) && (
                <BlockSurfaceBackdrop surface={state.panelBSurface} />
              )}

              {/* Fixed Heading */}
              <div className={`relative z-10 border-b pb-4 text-center ${dividerColor}`}>
                <h2
                  className={`font-bold tracking-tight ${primaryText}`}
                  style={{
                    fontFamily: getFontStack(state.fonts.scheduleHeading),
                    fontSize: `${state.fontSizes.scheduleHeading ?? 24}px`,
                    lineHeight: 1.25,
                    ...getTextColorStyle(state.colors.scheduleHeading),
                  }}
                >
                  {FIXED_SCHEDULE_HEADING}
                </h2>
              </div>

              {/* Schedule Rows */}
              <div
                className={`relative z-10 ${isDense ? 'mt-4 divide-y' : 'mt-6 divide-y'}`}
                style={{
                  fontFamily: getFontStack(state.fonts.scheduleBody),
                }}
              >
              {rowsToRender.length === 0 ? (
                isPreview ? (
                  <div
                    className={`mt-4 rounded-lg border border-dashed px-4 py-8 text-center text-xs ${placeholderClass}`}
                  >
                    Chưa có khung giờ. Thêm nội dung lịch trình ở bảng chỉnh sửa.
                  </div>
                ) : null
              ) : (
                rowsToRender.map((item) => {
                  const timeText = item.time.trim();
                  const activityText = item.activity.trim();
                  const rowSize =
                    state.fontSizes.scheduleBody ?? (isDense ? 13 : 14);
                  return (
                    <div
                      key={item.id}
                      className={`grid grid-cols-[72px_1fr] items-baseline gap-4 ${
                        isDense ? 'py-2' : 'py-3'
                      } ${dividerColor}`}
                    >
                      <div
                        className={`font-semibold tabular-nums ${
                          state.colors.scheduleBody ? '' : primaryText
                        }`}
                        style={{
                          fontSize: `${rowSize}px`,
                          ...getTextColorStyle(state.colors.scheduleBody),
                        }}
                      >
                        {timeText || (isPreview ? '--:--' : '')}
                      </div>
                      <div
                        className={`min-w-0 break-words leading-relaxed ${
                          state.colors.scheduleBody ? '' : secondaryText
                        }`}
                        style={{
                          fontSize: `${rowSize}px`,
                          ...getTextColorStyle(state.colors.scheduleBody),
                        }}
                      >
                        {activityText ||
                          (isPreview ? (
                            <span className="italic opacity-60">
                              Chưa nhập hoạt động
                            </span>
                          ) : (
                            ''
                          ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          </DraggableLayer>
        </div>
      )}
    </div>
  );
}
