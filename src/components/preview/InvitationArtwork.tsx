import type {
  BlockOffset,
  InvitationState,
  MovableBlockKey,
} from '../../types/invitation';
import { PANEL_HEIGHT, PANEL_WIDTH } from '../../types/invitation';
import { InvitationInfoPanel } from './InvitationInfoPanel';
import { SchedulePanel } from './SchedulePanel';

export type ArtworkRenderTarget = 'full' | 'panelA' | 'panelB';

interface InvitationArtworkProps {
  state: InvitationState;
  mode: 'preview' | 'export';
  renderTarget?: ArtworkRenderTarget;
  previewScale?: number;
  onScheduleOverflowChange?: (isOverflowing: boolean) => void;
  onChangeBlockOffset?: (key: MovableBlockKey, offset: BlockOffset) => void;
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
}: InvitationArtworkProps) {
  const panelABackground =
    state.format === 'double' && state.backgroundMode === 'separate'
      ? state.panelABackground
      : state.sharedBackground;

  const panelBBackground =
    state.format === 'double' && state.backgroundMode === 'separate'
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
    >
      {showPanelA && (
        <InvitationInfoPanel
          state={state}
          background={panelABackground}
          mode={mode}
          previewScale={previewScale}
          onChangeBlockOffset={onChangeBlockOffset}
        />
      )}

      {showPanelB && (
        <SchedulePanel
          state={state}
          background={panelBBackground}
          mode={mode}
          previewScale={previewScale}
          onOverflowChange={onScheduleOverflowChange}
          onChangeBlockOffset={onChangeBlockOffset}
        />
      )}

      {/* Preview-only vertical fold guide for double-panel format (never exported) */}
      {mode === 'preview' &&
        state.format === 'double' &&
        renderTarget === 'full' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-20 -translate-x-1/2 border-l-2 border-dashed border-stone-500/50"
          />
        )}
    </div>
  );
}
