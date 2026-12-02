import { useId } from 'react';
import type { StrokeSettings } from '../../types/invitation';
import { isGradientColor, parseGradientColor } from '../../utils/colorFill';

interface StrokeFrameSvgProps {
  stroke: StrokeSettings;
  radius?: number;
}

/**
 * Renders a crisp vector border (solid or linear-gradient) using inline SVG.
 * Works identically in browser live preview and html-to-image PNG exports.
 */
export function StrokeFrameSvg({ stroke, radius = 0 }: StrokeFrameSvgProps) {
  const gradientId = useId();

  if (stroke.type === 'none' || stroke.width <= 0 || stroke.opacity <= 0) {
    return null;
  }

  const inset = stroke.inset ?? 0;
  const useGrad =
    stroke.type === 'gradient' || isGradientColor(stroke.color);
  const parsed = useGrad ? parseGradientColor(stroke.color) : null;

  // Convert CSS linear-gradient angle (0deg=to top, 90deg=to right, 135deg=to bottom-right)
  // to SVG x1,y1 -> x2,y2 percentages
  const rad = (((parsed?.angle ?? 135) - 90) * Math.PI) / 180;
  const x1 = 50 - Math.cos(rad) * 50;
  const y1 = 50 - Math.sin(rad) * 50;
  const x2 = 50 + Math.cos(rad) * 50;
  const y2 = 50 + Math.sin(rad) * 50;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-20"
      style={{
        top: `${inset}px`,
        right: `${inset}px`,
        bottom: `${inset}px`,
        left: `${inset}px`,
        opacity: stroke.opacity,
      }}
    >
      <svg
        width="100%"
        height="100%"
        className="block h-full w-full overflow-visible"
      >
        {useGrad && parsed && (
          <defs>
            <linearGradient
              id={gradientId}
              x1={`${x1.toFixed(1)}%`}
              y1={`${y1.toFixed(1)}%`}
              x2={`${x2.toFixed(1)}%`}
              y2={`${y2.toFixed(1)}%`}
            >
              <stop offset="0%" stopColor={parsed.startColor} />
              <stop offset="100%" stopColor={parsed.endColor} />
            </linearGradient>
          </defs>
        )}
        <rect
          x={stroke.width / 2}
          y={stroke.width / 2}
          width={`calc(100% - ${stroke.width}px)`}
          height={`calc(100% - ${stroke.width}px)`}
          rx={radius}
          ry={radius}
          fill="none"
          stroke={useGrad ? `url(#${gradientId})` : stroke.color}
          strokeWidth={stroke.width}
        />
      </svg>
    </div>
  );
}
