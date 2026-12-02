import type { BackgroundPosition, BackgroundSettings, TextTheme } from '../../types/invitation';

interface PanelBackgroundLayerProps {
  settings: BackgroundSettings;
  textTheme: TextTheme;
  overlayOpacity: number;
}

const OBJECT_POSITION_CLASS: Record<BackgroundPosition, string> = {
  center: 'object-center',
  top: 'object-top',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right',
};

export function PanelBackgroundLayer({
  settings,
  textTheme,
  overlayOpacity,
}: PanelBackgroundLayerProps) {
  const fitClass = settings.fit === 'contain' ? 'object-contain' : 'object-cover';
  const posClass = OBJECT_POSITION_CLASS[settings.position];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        backgroundColor: '#faf9f6',
      }}
    >
      {settings.image && (
        <img
          src={settings.image.dataUrl}
          alt=""
          className={`h-full w-full ${fitClass} ${posClass}`}
        />
      )}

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
    </div>
  );
}
