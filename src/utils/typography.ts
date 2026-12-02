export interface ResponsiveFontStyle {
  fontSizePx: number;
  lineHeight: number;
  maxLines: number;
  isLongWarning: boolean;
}

/**
 * Calculates balanced responsive typography for the Attendee Name.
 * - Max font size: 32px (short names)
 * - Min font size: 17px (very long names)
 * - Progressively reduces font size as length grows so the name
 *   stays centered, balanced, and readable across 1–2 lines without clipping.
 */
export function getAttendeeNameTypography(name: string): ResponsiveFontStyle {
  const trimmed = name.trim();
  const len = trimmed.length;

  if (len <= 18) {
    return { fontSizePx: 32, lineHeight: 1.25, maxLines: 2, isLongWarning: false };
  }
  if (len <= 26) {
    return { fontSizePx: 28, lineHeight: 1.26, maxLines: 2, isLongWarning: false };
  }
  if (len <= 36) {
    return { fontSizePx: 24, lineHeight: 1.28, maxLines: 2, isLongWarning: false };
  }
  if (len <= 50) {
    return { fontSizePx: 21, lineHeight: 1.3, maxLines: 3, isLongWarning: false };
  }
  if (len <= 68) {
    return { fontSizePx: 19, lineHeight: 1.32, maxLines: 3, isLongWarning: true };
  }
  return { fontSizePx: 17, lineHeight: 1.34, maxLines: 4, isLongWarning: true };
}

/**
 * Calculates responsive typography for the Program / Event Title in Text mode.
 * Primary visual headline with strong hierarchy.
 * - Max font size: 34px
 * - Min font size: 18px
 */
export function getProgramTitleTypography(title: string): ResponsiveFontStyle {
  const trimmed = title.trim();
  const len = trimmed.length;

  if (len <= 22) {
    return { fontSizePx: 34, lineHeight: 1.2, maxLines: 2, isLongWarning: false };
  }
  if (len <= 38) {
    return { fontSizePx: 29, lineHeight: 1.22, maxLines: 3, isLongWarning: false };
  }
  if (len <= 58) {
    return { fontSizePx: 24, lineHeight: 1.26, maxLines: 3, isLongWarning: false };
  }
  if (len <= 85) {
    return { fontSizePx: 21, lineHeight: 1.28, maxLines: 4, isLongWarning: true };
  }
  return { fontSizePx: 18, lineHeight: 1.32, maxLines: 5, isLongWarning: true };
}

/**
 * Calculates responsive typography for Company Name.
 */
export function getCompanyNameTypography(name: string): ResponsiveFontStyle {
  const len = name.trim().length;
  if (len <= 35) {
    return { fontSizePx: 14, lineHeight: 1.35, maxLines: 2, isLongWarning: false };
  }
  if (len <= 60) {
    return { fontSizePx: 13, lineHeight: 1.35, maxLines: 2, isLongWarning: false };
  }
  return { fontSizePx: 12, lineHeight: 1.35, maxLines: 3, isLongWarning: true };
}

export const TEXT_LENGTH_GUIDELINES = {
  companyName: 70,
  attendeeName: 60,
  programTitle: 80,
  venueName: 75,
  venueAddress: 130,
  scheduleActivity: 120,
} as const;
