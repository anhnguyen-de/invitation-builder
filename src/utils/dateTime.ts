const VIETNAMESE_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export interface DateTimeValidationResult {
  isValidDate: boolean;
  isValidTime: boolean;
  dateError: string | null;
  timeError: string | null;
  formattedDisplay: string | null;
}

/**
 * Parses an ISO date string (YYYY-MM-DD) safely in local calendar terms
 * without UTC timezone shift bugs.
 */
export function parseIsoDate(dateStr: string): { year: number; month: number; day: number; date: Date } | null {
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return { year, month, day, date };
}

/**
 * Validates a 24-hour time string (HH:mm).
 */
export function parseTime24(timeStr: string): { hours: string; minutes: string } | null {
  const trimmed = timeStr.trim();
  if (!trimmed) return null;

  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(trimmed);
  if (!match) return null;

  return { hours: match[1], minutes: match[2] };
}

/**
 * Derives the exact Vietnamese weekday name from a YYYY-MM-DD date string.
 */
export function getVietnameseWeekday(dateStr: string): string | null {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return null;
  return VIETNAMESE_WEEKDAYS[parsed.date.getDay()];
}

export interface EventDateTimeParts {
  weekday: string | null;
  time: string | null;
  dateFormatted: string | null;
}

/**
 * Splits validated event date and time into separate parts so
 * Weekday & Date can share one typography style while Time (HH:mm)
 * can use its own independent font, size, color, and stroke.
 */
export function getEventDateTimeParts(
  dateStr: string,
  timeStr: string,
): EventDateTimeParts {
  const parsedDate = parseIsoDate(dateStr);
  const parsedTime = parseTime24(timeStr);

  return {
    weekday: parsedDate ? VIETNAMESE_WEEKDAYS[parsedDate.date.getDay()] : null,
    time: parsedTime ? `${parsedTime.hours}:${parsedTime.minutes}` : null,
    dateFormatted: parsedDate
      ? `${String(parsedDate.day).padStart(2, '0')}/${String(parsedDate.month).padStart(2, '0')}/${parsedDate.year}`
      : null,
  };
}

/**
 * Formats date and time in the exact required structure:
 *   Thứ | Giờ:phút | Ngày/Tháng/Năm
 * Example: "Thứ Sáu | 18:30 | 25/12/2026"
 *
 * Returns null if neither date nor time is provided or valid.
 */
export function formatEventDateTime(dateStr: string, timeStr: string): string | null {
  const parsedDate = parseIsoDate(dateStr);
  const parsedTime = parseTime24(timeStr);

  if (!parsedDate && !parsedTime) {
    return null;
  }

  const parts: string[] = [];

  if (parsedDate) {
    parts.push(VIETNAMESE_WEEKDAYS[parsedDate.date.getDay()]);
  }

  if (parsedTime) {
    parts.push(`${parsedTime.hours}:${parsedTime.minutes}`);
  }

  if (parsedDate) {
    const dd = String(parsedDate.day).padStart(2, '0');
    const mm = String(parsedDate.month).padStart(2, '0');
    parts.push(`${dd}/${mm}/${parsedDate.year}`);
  }

  return parts.join(' | ');
}

export function validateEventDateTime(dateStr: string, timeStr: string): DateTimeValidationResult {
  const hasDate = dateStr.trim().length > 0;
  const hasTime = timeStr.trim().length > 0;

  const parsedDate = parseIsoDate(dateStr);
  const parsedTime = parseTime24(timeStr);

  const isValidDate = !hasDate || parsedDate !== null;
  const isValidTime = !hasTime || parsedTime !== null;

  return {
    isValidDate,
    isValidTime,
    dateError: hasDate && !parsedDate ? 'Ngày không hợp lệ. Vui lòng chọn đúng định dạng ngày.' : null,
    timeError: hasTime && !parsedTime ? 'Giờ không hợp lệ. Vui lòng nhập theo định dạng 24 giờ (HH:mm).' : null,
    formattedDisplay: formatEventDateTime(dateStr, timeStr),
  };
}
