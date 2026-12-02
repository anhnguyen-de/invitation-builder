import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  FIXED_ATTEND_LINE,
  FIXED_COMPANY_NAME,
  FIXED_DEPARTMENT_NAME,
  FIXED_INVITATION_LINE,
  FIXED_MINISTRY_NAME,
  FIXED_SCHEDULE_HEADING,
  INITIAL_INVITATION_STATE,
  type InvitationState,
} from '../../../types/invitation';
import { InvitationArtwork, getArtworkDimensions } from '../InvitationArtwork';

const POPULATED_STATE: InvitationState = {
  ...INITIAL_INVITATION_STATE,
  format: 'double',
  companyName: 'CÔNG TY CỔ PHẦN CÔNG NGHỆ MINH ANH',
  companyLogo: {
    dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
    fileName: 'logo.png',
    mimeType: 'image/png',
    width: 240,
    height: 80,
  },
  attendeeName: 'Ông Nguyễn Hoàng Anh Quân',
  titleMode: 'text',
  programTitleText: 'Hội nghị Tri ân Khách hàng 2026',
  eventDate: '2026-12-25',
  eventTime: '18:30',
  venueName: 'Trung tâm Hội nghị Gem Center',
  venueAddress: 'Số 8 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh',
  scheduleItems: [
    { id: '1', time: '18:00', activity: 'Đón khách và chụp ảnh lưu niệm' },
    { id: '2', time: '18:30', activity: 'Khai mạc chương trình' },
  ],
};

describe('InvitationArtwork rendering and export parity', () => {
  it('omits all placeholder copy and fold guides in export mode when fields are empty', () => {
    const previewHtml = renderToStaticMarkup(
      <InvitationArtwork state={INITIAL_INVITATION_STATE} mode="preview" />,
    );
    const exportHtml = renderToStaticMarkup(
      <InvitationArtwork state={INITIAL_INVITATION_STATE} mode="export" />,
    );

    // Preview shows non-fabricated structural placeholders for editable fields
    expect(previewHtml).toContain('Tên người tham dự');
    expect(previewHtml).toContain('Thứ | Giờ:phút | Ngày/Tháng/Năm');

    // Export omits all empty-field placeholders
    expect(exportHtml).not.toContain('Logo công ty');
    expect(exportHtml).not.toContain('Tên người tham dự');
    expect(exportHtml).not.toContain('Tên chương trình');
    expect(exportHtml).not.toContain('Thứ | Giờ:phút | Ngày/Tháng/Năm');
    expect(exportHtml).not.toContain('Tên địa điểm');
    expect(exportHtml).not.toContain('Địa chỉ');
    // Fixed visible header & invitation lines remain rendered
    expect(exportHtml).toContain(FIXED_MINISTRY_NAME);
    expect(exportHtml).toContain(FIXED_COMPANY_NAME);
    expect(exportHtml).toContain(FIXED_DEPARTMENT_NAME);
    expect(exportHtml).toContain(FIXED_INVITATION_LINE);
  });

  it('renders Panel A content in exact order and supports swapping logo above header texts', () => {
    const textFirstHtml = renderToStaticMarkup(
      <InvitationArtwork state={POPULATED_STATE} mode="export" renderTarget="panelA" />,
    );

    const positions = [
      textFirstHtml.indexOf(FIXED_MINISTRY_NAME),
      textFirstHtml.indexOf('CÔNG TY CỔ PHẦN CÔNG NGHỆ MINH ANH'),
      textFirstHtml.indexOf('data:image/png;base64,iVBORw0KGgo='),
      textFirstHtml.indexOf(FIXED_INVITATION_LINE),
      textFirstHtml.indexOf('Ông Nguyễn Hoàng Anh Quân'),
      textFirstHtml.indexOf(FIXED_ATTEND_LINE),
      textFirstHtml.indexOf('Hội nghị Tri ân Khách hàng 2026'),
      textFirstHtml.indexOf('Thứ Sáu'),
      textFirstHtml.indexOf('18:30'),
      textFirstHtml.indexOf('25/12/2026'),
      textFirstHtml.indexOf('Trung tâm Hội nghị Gem Center'),
      textFirstHtml.indexOf('Số 8 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh'),
    ];

    for (const pos of positions) {
      expect(pos).toBeGreaterThan(-1);
    }
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i]).toBeGreaterThan(positions[i - 1]);
    }

    const logoFirstHtml = renderToStaticMarkup(
      <InvitationArtwork
        state={{ ...POPULATED_STATE, headerOrder: 'logo-first' }}
        mode="export"
        renderTarget="panelA"
      />,
    );
    expect(
      logoFirstHtml.indexOf('data:image/png;base64,iVBORw0KGgo='),
    ).toBeLessThan(logoFirstHtml.indexOf(FIXED_MINISTRY_NAME));
  });

  it('respects visibility toggles without leaving hidden content in export', () => {
    const hiddenState: InvitationState = {
      ...POPULATED_STATE,
      visibility: {
        ministryName: false,
        companyName: false,
        departmentName: false,
        companyLogo: false,
        invitationLine: false,
        attendeeName: true,
        attendLine: false,
        programTitle: true,
        dateTime: false,
        venue: false,
        schedulePanel: false,
      },
    };

    const html = renderToStaticMarkup(
      <InvitationArtwork state={hiddenState} mode="export" renderTarget="full" />,
    );

    expect(html).not.toContain(FIXED_MINISTRY_NAME);
    expect(html).not.toContain(FIXED_DEPARTMENT_NAME);
    expect(html).not.toContain('CÔNG TY CỔ PHẦN CÔNG NGHỆ MINH ANH');
    expect(html).not.toContain('data:image/png;base64,iVBORw0KGgo=');
    expect(html).not.toContain(FIXED_INVITATION_LINE);
    expect(html).not.toContain('Thứ Sáu | 18:30 | 25/12/2026');
    expect(html).not.toContain('Trung tâm Hội nghị Gem Center');
    expect(html).not.toContain(FIXED_SCHEDULE_HEADING);
    expect(html).not.toContain('Đón khách và chụp ảnh lưu niệm');

    // Still renders visible items
    expect(html).toContain('Ông Nguyễn Hoàng Anh Quân');
    expect(html).toContain('Hội nghị Tri ân Khách hàng 2026');
    // Double-panel structure stays 1120px wide even when schedule content is hidden
    expect(html).toContain('width:1120px');
  });

  it('supports program title in image mode with contain fitting', () => {
    const imageTitleState: InvitationState = {
      ...POPULATED_STATE,
      titleMode: 'image',
      programTitleImage: {
        dataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
        fileName: 'title-art.svg',
        mimeType: 'image/svg+xml',
        width: 400,
        height: 120,
      },
    };

    const html = renderToStaticMarkup(
      <InvitationArtwork state={imageTitleState} mode="export" renderTarget="panelA" />,
    );

    expect(html).toContain('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=');
    expect(html).toContain('object-contain');
    expect(html).not.toContain('Hội nghị Tri ân Khách hàng 2026');
  });

  it('computes accurate flat dimensions for single, double, and separate panel exports', () => {
    expect(getArtworkDimensions(INITIAL_INVITATION_STATE, 'full')).toEqual({
      width: 560,
      height: 792,
    });
    expect(getArtworkDimensions(POPULATED_STATE, 'full')).toEqual({
      width: 1120,
      height: 792,
    });
    expect(getArtworkDimensions(POPULATED_STATE, 'panelA')).toEqual({
      width: 560,
      height: 792,
    });
    expect(getArtworkDimensions(POPULATED_STATE, 'panelB')).toEqual({
      width: 560,
      height: 792,
    });
  });

  it('renders fold guide only in preview mode, never in export mode', () => {
    const previewHtml = renderToStaticMarkup(
      <InvitationArtwork state={POPULATED_STATE} mode="preview" renderTarget="full" />,
    );
    const exportHtml = renderToStaticMarkup(
      <InvitationArtwork state={POPULATED_STATE} mode="export" renderTarget="full" />,
    );

    expect(previewHtml).toContain('border-dashed');
    expect(exportHtml).not.toContain('border-dashed');
  });
});
