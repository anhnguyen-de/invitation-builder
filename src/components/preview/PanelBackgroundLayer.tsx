import type {
  BackgroundPosition,
  BackgroundSettings,
  TextTheme,
} from '../../types/invitation';
import { getFillStyle } from '../../utils/colorFill';
import { StrokeFrameSvg } from './StrokeFrameSvg';

interface PanelBackgroundLayerProps {
  settings: BackgroundSettings;
  textTheme: TextTheme;
  overlayOpacity: number;
  /** Used when exporting a single half of a shared double-panel spread */
  spreadHalf?: 'left' | 'right';
}

const OBJECT_POSITION_CLASS: Record<BackgroundPosition, string> = {
  center: 'object-center',
  top: 'object-top',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right',
};

const TRANSFORM_ORIGIN_MAP: Record<BackgroundPosition, string> = {
  center: 'center center',
  top: 'center top',
  bottom: 'center bottom',
  left: 'left center',
  right: 'right center',
};

export function PanelBackgroundLayer({
  settings,
  textTheme,
  overlayOpacity,
  spreadHalf,
}: PanelBackgroundLayerProps) {
  const fitClass = settings.fit === 'contain' ? 'object-contain' : 'object-cover';
  const posClass = OBJECT_POSITION_CLASS[settings.position];
  const imgOpacity = settings.opacity ?? 1;
  const imgScale = settings.scale ?? 1;
  const imgStyle = {
    opacity: imgOpacity,
    transform: imgScale !== 1 ? `scale(${imgScale})` : undefined,
    transformOrigin: TRANSFORM_ORIGIN_MAP[settings.position],
  };

  const baseFillStyle = settings.bgFill
    ? getFillStyle(settings.bgFill, 1)
    : { backgroundColor: '#faf9f6' };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={baseFillStyle}
    >
      {settings.image &&
        (spreadHalf ? (
          <div
            className="absolute top-0 bottom-0"
            style={{
              width: '200%',
              left: spreadHalf === 'right' ? '-100%' : '0',
            }}
          >
            <img
              src={settings.image.dataUrl}
              alt=""
              style={imgStyle}
              className={`h-full w-full ${fitClass} ${posClass}`}
            />
          </div>
        ) : (
          <img
            src={settings.image.dataUrl}
            alt=""
            style={imgStyle}
            className={`h-full w-full ${fitClass} ${posClass}`}
          />
        ))}

      {overlayOpacity > 0 && (
        <div
          className="absolute inset-0"
          style={{
            backgroundColor:
              textTheme === 'dark'
                ? `rgba(255, 255, 255, ${overlayOpacity})`
                : `rgba(15, 15, 18, ${overlayOpacity})`,
          }}
        />
      )}

      {settings.stroke && <StrokeFrameSvg stroke={settings.stroke} radius={0} />}
    </div>
  );
}
