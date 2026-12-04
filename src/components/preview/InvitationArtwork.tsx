import type {
  BlockOffset,
  InvitationState,
  MovableBlockKey,
  PhotoFrameItem,
  StickerItem,
} from '../../types/invitation';
import { PANEL_HEIGHT, PANEL_WIDTH } from '../../types/invitation';
import { InvitationInfoPanel } from './InvitationInfoPanel';
import { PanelBackgroundLayer } from './PanelBackgroundLayer';
import { PhotoFrameCanvasLayer } from './PhotoFrameCanvasLayer';
import { SchedulePanel } from './SchedulePanel';
import { StickerCanvasLayer } from './StickerCanvasLayer';

export type ArtworkRenderTarget = 'full' | 'panelA' | 'panelB';

interface InvitationArtworkProps {
  state: InvitationState;
  mode: 'preview' | 'export';
  renderTarget?: ArtworkRenderTarget;
  previewScale?: number;
  onScheduleOverflowChange?: (isOverflowing: boolean) => void;
  onChangeBlockOffset?: (key: MovableBlockKey, offset: BlockOffset) => void;
  selectedStickerId?: string | null;
  onSelectSticker?: (id: string | null) => void;
  onUpdateSticker?: (id: string, patch: Partial<StickerItem>) => void;
  onDuplicateSticker?: (id: string) => void;
  onDeleteSticker?: (id: string) => void;
  selectedPhotoFrameId?: string | null;
  onSelectPhotoFrame?: (id: string | null) => void;
  onUpdatePhotoFrame?: (id: string, patch: Partial<PhotoFrameItem>) => void;
  onDuplicatePhotoFrame?: (id: string) => void;
  onDeletePhotoFrame?: (id: string) => void;
}

export function getArtworkDimensions(
  state: InvitationState,
  renderTarget: ArtworkRenderTarget = 'full',
): { width: number; height: number } {
  if (state.format === 'double' && renderTarget === 'full') {
    return { width: PANEL_WIDTH * 2, height: PANEL_HEIGHT };
  }
  return { width: PANEL_WIDTH, height: PANEL_HEIGHT };
}

export function InvitationArtwork({
  state,
  mode,
  renderTarget = 'full',
  previewScale = 1,
  onScheduleOverflowChange,
  onChangeBlockOffset,
  selectedStickerId = null,
  onSelectSticker,
  onUpdateSticker,
  onDuplicateSticker,
  onDeleteSticker,
  selectedPhotoFrameId = null,
  onSelectPhotoFrame,
  onUpdatePhotoFrame,
  onDuplicatePhotoFrame,
  onDeletePhotoFrame,
}: InvitationArtworkProps) {
  const isDoubleShared =
    state.format === 'double' && state.backgroundMode === 'shared';

  const isFullSharedSpread = isDoubleShared && renderTarget === 'full';

  const panelABackground = isFullSharedSpread
    ? null
    : state.format === 'double' && state.backgroundMode === 'separate'
      ? state.panelABackground
      : state.sharedBackground;

  const panelBBackground = isFullSharedSpread
    ? null
    : state.format === 'double' && state.backgroundMode === 'separate'
      ? state.panelBBackground
      : state.sharedBackground;

  const showPanelA =
    state.format === 'single' ||
    renderTarget === 'full' ||
    renderTarget === 'panelA';

  const showPanelB =
    state.format === 'double' &&
    (renderTarget === 'full' || renderTarget === 'panelB');

  const { width, height } = getArtworkDimensions(state, renderTarget);

  return (
    <div
      className="relative flex overflow-hidden bg-[#faf9f6]"
      style={{ width, height }}
      onPointerDown={
        mode === 'preview'
          ? () => {
              onSelectSticker?.(null);
              onSelectPhotoFrame?.(null);
            }
          : undefined
      }
    >
      {/* Seamless full-spread background across both panels in double-panel shared mode */}
      {isFullSharedSpread && (
        <PanelBackgroundLayer
          settings={state.sharedBackground}
          textTheme={state.textTheme}
          overlayOpacity={state.overlayOpacity}
        />
      )}

      {/* Back-layer photo frames (above background, behind text) */}
      <PhotoFrameCanvasLayer
        frames={state.photoFrames}
        layer="back"
        format={state.format}
        mode={mode}
        renderTarget={renderTarget}
        previewScale={previewScale}
        selectedFrameId={selectedPhotoFrameId}
        onSelectFrame={onSelectPhotoFrame}
        onUpdateFrame={onUpdatePhotoFrame}
        onDuplicateFrame={onDuplicatePhotoFrame}
        onDeleteFrame={onDeletePhotoFrame}
      />

      {/* Back-layer stickers (above background, behind text) */}
      <StickerCanvasLayer
        stickers={state.stickers}
        layer="back"
        format={state.format}
        mode={mode}
        renderTarget={renderTarget}
        previewScale={previewScale}
        selectedStickerId={selectedStickerId}
        onSelectSticker={onSelectSticker}
        onUpdateSticker={onUpdateSticker}
        onDuplicateSticker={onDuplicateSticker}
        onDeleteSticker={onDeleteSticker}
      />

      {showPanelA && (
        <InvitationInfoPanel
          state={state}
          background={panelABackground}
          spreadHalf={
            isDoubleShared && renderTarget === 'panelA' ? 'left' : undefined
          }
          mode={mode}
          previewScale={previewScale}
          onChangeBlockOffset={onChangeBlockOffset}
        />
      )}

      {showPanelB && (
        <SchedulePanel
          state={state}
          background={panelBBackground}
          spreadHalf={
            isDoubleShared && renderTarget === 'panelB' ? 'right' : undefined
          }
          mode={mode}
          previewScale={previewScale}
          onOverflowChange={onScheduleOverflowChange}
          onChangeBlockOffset={onChangeBlockOffset}
        />
      )}

      {/* Front-layer photo frames (above text, below front stickers) */}
      <PhotoFrameCanvasLayer
        frames={state.photoFrames}
        layer="front"
        format={state.format}
        mode={mode}
        renderTarget={renderTarget}
        previewScale={previewScale}
        selectedFrameId={selectedPhotoFrameId}
        onSelectFrame={onSelectPhotoFrame}
        onUpdateFrame={onUpdatePhotoFrame}
        onDuplicateFrame={onDuplicatePhotoFrame}
        onDeleteFrame={onDeletePhotoFrame}
      />

      {/* Front-layer stickers (above text) */}
      <StickerCanvasLayer
        stickers={state.stickers}
        layer="front"
        format={state.format}
        mode={mode}
        renderTarget={renderTarget}
        previewScale={previewScale}
        selectedStickerId={selectedStickerId}
        onSelectSticker={onSelectSticker}
        onUpdateSticker={onUpdateSticker}
        onDuplicateSticker={onDuplicateSticker}
        onDeleteSticker={onDeleteSticker}
      />

      {/* Preview-only vertical fold guide for double-panel format (never exported) */}
      {mode === 'preview' &&
        state.format === 'double' &&
        renderTarget === 'full' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-30 -translate-x-1/2 border-l-2 border-dashed border-stone-500/50"
          />
        )}
    </div>
  );
}
