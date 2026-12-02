import type { CSSProperties } from 'react';

export interface ParsedGradient {
  angle: number;
  startColor: string;
  endColor: string;
}

export const DEFAULT_GRADIENT: ParsedGradient = {
  angle: 135,
  startColor: '#f3d27a',
  endColor: '#b8860b',
};

export const SOLID_SWATCHES = [
  { hex: '#1c1917', name: 'Đen than' },
  { hex: '#ffffff', name: 'Trắng' },
  { hex: '#b8860b', name: 'Vàng đồng' },
  { hex: '#d4af37', name: 'Vàng kim' },
  { hex: '#1e3a5f', name: 'Xanh navy' },
  { hex: '#0d5c3b', name: 'Xanh ngọc' },
  { hex: '#8b1e2d', name: 'Đỏ đô' },
] as const;

export const GRADIENT_PRESETS: { name: string; value: string }[] = [
  {
    name: 'Vàng kim sang trọng',
    value: 'linear-gradient(135deg, #f6e08b, #b8860b)',
  },
  {
    name: 'Xanh ngọc lục bảo',
    value: 'linear-gradient(135deg, #10b981, #064e3b)',
  },
  {
    name: 'Xanh navy doanh nghiệp',
    value: 'linear-gradient(135deg, #3b82f6, #172554)',
  },
  {
    name: 'Bạc ánh kim',
    value: 'linear-gradient(135deg, #f8fafc, #94a3b8)',
  },
  {
    name: 'Đỏ rượu vang',
    value: 'linear-gradient(135deg, #dc2626, #7f1d1d)',
  },
  {
    name: 'Hoàng hôn vàng đồng',
    value: 'linear-gradient(135deg, #fbbf24, #92400e)',
  },
];

export function isGradientColor(value: string | undefined | null): boolean {
  return typeof value === 'string' && value.trim().startsWith('linear-gradient(');
}

export function buildGradientColor({
  angle,
  startColor,
  endColor,
}: ParsedGradient): string {
  return `linear-gradient(${Math.round(angle)}deg, ${startColor}, ${endColor})`;
}

export function parseGradientColor(value: string): ParsedGradient {
  const match =
    /^linear-gradient\(\s*(-?\d+(?:\.\d+)?)deg\s*,\s*(#[0-9a-fA-F]{3,8})\s*,\s*(#[0-9a-fA-F]{3,8})\s*\)$/.exec(
      value.trim(),
    );
  if (!match) return { ...DEFAULT_GRADIENT };
  return {
    angle: Number(match[1]),
    startColor: match[2],
    endColor: match[3],
  };
}

/**
 * Returns inline CSS properties for text color, supporting both solid hex
 * and linear-gradient(...) text fills.
 */
export function getTextColorStyle(color: string): CSSProperties {
  if (!color) return {};
  if (isGradientColor(color)) {
    return {
      backgroundImage: color,
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      WebkitTextFillColor: 'transparent',
    };
  }
  return { color };
}

/**
 * Returns inline CSS properties for box fills, supporting solid hex and gradients.
 */
export function getFillStyle(color: string, opacity = 1): CSSProperties {
  if (isGradientColor(color)) {
    return {
      backgroundImage: color,
      opacity,
    };
  }
  return {
    backgroundColor: color,
    opacity,
  };
}
