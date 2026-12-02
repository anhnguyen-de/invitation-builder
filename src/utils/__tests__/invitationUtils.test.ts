import { describe, expect, it } from 'vitest';
import {
  formatEventDateTime,
  getVietnameseWeekday,
  parseIsoDate,
  parseTime24,
  validateEventDateTime,
} from '../dateTime';
import {
  getAttendeeNameTypography,
  getProgramTitleTypography,
} from '../typography';
import { sanitizeSvgText, validateImageFile } from '../imageUpload';
import { buildExportFileName } from '../exportPng';
import {
  FONT_OPTIONS,
  INVITATION_FONTS,
  REGISTERED_FONT_FACES,
} from '../../config/fonts';

describe('Vietnamese date and time formatting', () => {
  it('formats exact structure Thứ | Giờ:phút | Ngày/Tháng/Năm', () => {
    expect(formatEventDateTime('2026-12-25', '18:30')).toBe(
      'Thứ Sáu | 18:30 | 25/12/2026',
    );
  });

  it('derives Vietnamese weekdays accurately across all days of the week', () => {
    expect(getVietnameseWeekday('2026-12-20')).toBe('Chủ Nhật');
    expect(getVietnameseWeekday('2026-12-21')).toBe('Thứ Hai');
    expect(getVietnameseWeekday('2026-12-22')).toBe('Thứ Ba');
    expect(getVietnameseWeekday('2026-12-23')).toBe('Thứ Tư');
    expect(getVietnameseWeekday('2026-12-24')).toBe('Thứ Năm');
    expect(getVietnameseWeekday('2026-12-25')).toBe('Thứ Sáu');
    expect(getVietnameseWeekday('2026-12-26')).toBe('Thứ Bảy');
  });

  it('returns null when both date and time are empty', () => {
    expect(formatEventDateTime('', '')).toBeNull();
  });

  it('validates invalid calendar dates and 24-hour times', () => {
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseTime24('25:00')).toBeNull();
    expect(parseTime24('09:05')).toEqual({ hours: '09', minutes: '05' });

    const invalidResult = validateEventDateTime('2026-02-30', '24:99');
    expect(invalidResult.isValidDate).toBe(false);
    expect(invalidResult.isValidTime).toBe(false);
    expect(invalidResult.dateError).toBeTruthy();
    expect(invalidResult.timeError).toBeTruthy();
  });
});

describe('Responsive typography scaling', () => {
  it('progressively reduces attendee name font size for short, medium, and long Vietnamese names', () => {
    const shortName = getAttendeeNameTypography('Anh Minh');
    const mediumName = getAttendeeNameTypography('Ông Nguyễn Hoàng Anh Quân');
    const longName = getAttendeeNameTypography(
      'Ông/Bà Nguyễn Trần Hoàng Phương Thảo Vy – Giám đốc Khối Kinh doanh Doanh nghiệp',
    );

    expect(shortName.fontSizePx).toBeGreaterThan(mediumName.fontSizePx);
    expect(mediumName.fontSizePx).toBeGreaterThan(longName.fontSizePx);
    expect(longName.fontSizePx).toBeGreaterThanOrEqual(17);
    expect(longName.isLongWarning).toBe(true);
  });

  it('progressively reduces program title font size for long titles', () => {
    const shortTitle = getProgramTitleTypography('Lễ Tổng Kết 2026');
    const longTitle = getProgramTitleTypography(
      'Hội nghị Khách hàng Thường niên & Lễ Vinh danh Đối tác Chiến lược Xuất sắc Khu vực Miền Nam Năm 2026',
    );

    expect(shortTitle.fontSizePx).toBeGreaterThan(longTitle.fontSizePx);
    expect(longTitle.fontSizePx).toBeGreaterThanOrEqual(18);
    expect(longTitle.isLongWarning).toBe(true);
  });
});

describe('Image file validation and SVG sanitization', () => {
  it('accepts supported image types and rejects unsupported files', () => {
    const pngFile = new File(['abc'], 'logo.png', { type: 'image/png' });
    const svgFile = new File(['<svg></svg>'], 'mark.svg', {
      type: 'image/svg+xml',
    });
    const pdfFile = new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' });

    expect(validateImageFile(pngFile).valid).toBe(true);
    expect(validateImageFile(svgFile).valid).toBe(true);
    expect(validateImageFile(pdfFile).valid).toBe(false);
  });

  it('strips script tags and inline handlers from SVG content', () => {
    const dirty =
      '<svg onload="alert(1)"><script>alert(2)</script><rect width="10" height="10" /></svg>';
    const clean = sanitizeSvgText(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onload');
    expect(clean).toContain('<rect');
  });
});

describe('Export filename and font configuration', () => {
  it('slugifies Vietnamese titles cleanly for PNG download filenames', () => {
    expect(
      buildExportFileName('thiep-don', 'Hội nghị Tri ân Khách hàng 2026'),
    ).toBe('hoi-nghi-tri-an-khach-hang-2026-thiep-don.png');
    expect(buildExportFileName('thiep-gap-doi', '')).toBe(
      'thiep-moi-thiep-gap-doi.png',
    );
  });

  it('registers local Vietnamese sans, serif, and script font families', () => {
    expect(INVITATION_FONTS.sans.family).toBe('Be Vietnam Pro');
    expect(INVITATION_FONTS.display.family).toBe('Source Serif 4');
    expect(FONT_OPTIONS.length).toBe(9);
    expect(FONT_OPTIONS.some((f) => f.id === 'mona-sans')).toBe(true);
    expect(REGISTERED_FONT_FACES.length).toBeGreaterThanOrEqual(25);
  });
});
