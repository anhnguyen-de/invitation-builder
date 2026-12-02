import type { CSSProperties } from 'react';
import type {
  BackgroundSettings,
  BlockOffset,
  InvitationState,
  MovableBlockKey,
  TextStrokeSettings,
} from '../../types/invitation';
import {
  FIXED_ATTEND_LINE,
  FIXED_COMPANY_NAME,
  FIXED_DEPARTMENT_NAME,
  FIXED_INVITATION_LINE,
  FIXED_MINISTRY_NAME,
  PANEL_HEIGHT,
  PANEL_WIDTH,
} from '../../types/invitation';
import { getFontStack } from '../../config/fonts';
import { getTextColorStyle } from '../../utils/colorFill';
import { getEventDateTimeParts } from '../../utils/dateTime';
import {
  getAttendeeNameTypography,
  getCompanyNameTypography,
  getProgramTitleTypography,
} from '../../utils/typography';
import { PanelBackgroundLayer } from './PanelBackgroundLayer';
import { DraggableLayer } from './DraggableLayer';
import {
  BlockSurfaceBackdrop,
  hasActiveBlockSurface,
} from './BlockSurfaceBackdrop';

interface InvitationInfoPanelProps {
  state: InvitationState;
  background: BackgroundSettings | null;
  spreadHalf?: 'left' | 'right';
  mode: 'preview' | 'export';
  previewScale?: number;
  onChangeBlockOffset?: (key: MovableBlockKey, offset: BlockOffset) => void;
}

export function InvitationInfoPanel({
  state,
  background,
  spreadHalf,
  mode,
  previewScale = 1,
  onChangeBlockOffset,
}: InvitationInfoPanelProps) {
  const isPreview = mode === 'preview';
  const isDarkText = state.textTheme === 'dark';

  const primaryText = isDarkText ? 'text-stone-900' : 'text-white';
  const secondaryText = isDarkText ? 'text-stone-700' : 'text-stone-200';
  const mutedText = isDarkText ? 'text-stone-600' : 'text-stone-300';
  const dividerColor = isDarkText ? 'border-stone-900/20' : 'border-white/25';
  const placeholderClass = isDarkText
    ? 'border-stone-400/60 text-stone-400 bg-stone-900/[0.03]'
    : 'border-white/40 text-white/60 bg-white/10';

  const alignItemsClass =
    state.contentAlign === 'left'
      ? 'items-start text-left'
      : state.contentAlign === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';

  const justifyLogoClass =
    state.contentAlign === 'left'
      ? 'justify-start'
      : state.contentAlign === 'right'
        ? 'justify-end'
        : 'justify-center';

  const ministryName =
    state.ministryMode === 'custom'
      ? state.customMinistryName.trim()
      : FIXED_MINISTRY_NAME;
  const companyName =
    state.companyMode === 'custom'
      ? state.customCompanyName.trim()
      : state.companyName.trim() || FIXED_COMPANY_NAME;
  const departmentName =
    state.departmentMode === 'custom'
      ? state.customDepartmentName.trim()
      : FIXED_DEPARTMENT_NAME;
  const invitationLine =
    state.invitationLineMode === 'custom'
      ? state.customInvitationLine.trim()
      : FIXED_INVITATION_LINE;
  const attendLine =
    state.attendLineMode === 'custom'
      ? state.customAttendLine.trim()
      : state.attendLineText || FIXED_ATTEND_LINE;
  const activeLogo =
    state.logoMode === 'upload' ? state.customCompanyLogo : state.companyLogo;

  const attendeeName = state.attendeeName.trim();
  const programTitleText = state.programTitleText.trim();
  const dateTimeParts = getEventDateTimeParts(state.eventDate, state.eventTime);
  const hasDateTimeContent = Boolean(
    dateTimeParts.weekday || dateTimeParts.time || dateTimeParts.dateFormatted,
  );
  const venueName = state.venueName.trim();
  const venueAddress = state.venueAddress.trim();

  const companyTypo = getCompanyNameTypography(companyName);
  const attendeeTypo = getAttendeeNameTypography(attendeeName);
  const titleTypo = getProgramTitleTypography(programTitleText);

  const ministrySize = state.fontSizes.ministryName ?? 14;
  const companySize = state.fontSizes.companyName ?? companyTypo.fontSizePx;
  const departmentSize = state.fontSizes.departmentName ?? 13;
  const invitationLineSize =
    state.fontSizes.invitationLine ??
    (state.fonts.invitationLine === 'svn-ameyallinda' ? 24 : 15);
  const attendeeSize = state.fontSizes.attendeeName ?? attendeeTypo.fontSizePx;
  const attendLineSize =
    state.fontSizes.attendLine ??
    (state.fonts.attendLine === 'svn-ameyallinda' ? 24 : 15);
  const programTitleSize = state.fontSizes.programTitle ?? titleTypo.fontSizePx;
  const dateTimeSize = state.fontSizes.dateTime ?? 15;
  const eventTimeSize = state.fontSizes.eventTime ?? 18;
  const venueNameSize = state.fontSizes.venueName ?? 15;
  const venueAddressSize = state.fontSizes.venueAddress ?? 13;

  const getTextStrokeStyle = (stroke?: TextStrokeSettings): CSSProperties => {
    if (!stroke?.enabled || stroke.width <= 0) return {};
    return {
      WebkitTextStroke: `${stroke.width}px ${stroke.color}`,
      paintOrder: 'stroke fill',
    };
  };

  const datePartStyle: CSSProperties = {
    fontFamily: getFontStack(state.fonts.dateTime),
    fontSize: `${dateTimeSize}px`,
    lineHeight: 1.35,
    ...getTextColorStyle(state.colors.dateTime),
    ...getTextStrokeStyle(state.dateTimeStroke),
  };

  const timePartStyle: CSSProperties = {
    fontFamily: getFontStack(state.fonts.eventTime),
    fontSize: `${eventTimeSize}px`,
    lineHeight: 1.25,
    ...getTextColorStyle(state.colors.eventTime),
    ...getTextStrokeStyle(state.eventTimeStroke),
  };

  const hasVenueContent = venueName.length > 0 || venueAddress.length > 0;
  const hasHeaderTexts =
    state.visibility.ministryName ||
    state.visibility.companyName ||
    state.visibility.departmentName;
  const hasTopSection = hasHeaderTexts || state.visibility.companyLogo;

  const bindDrag = (key: MovableBlockKey) =>
    onChangeBlockOffset
      ? (offset: BlockOffset) => onChangeBlockOffset(key, offset)
      : undefined;

  const headerTextsBlock = hasHeaderTexts ? (
    <div className={`flex w-full flex-col gap-1 ${alignItemsClass}`}>
      {state.visibility.ministryName &&
        (ministryName ? (
          <DraggableLayer
            offset={state.offsets.ministryName}
            mode={mode}
            previewScale={previewScale}
            label={ministryName}
            onChangeOffset={bindDrag('ministryName')}
            className="w-full max-w-[460px]"
          >
            <p
              className={`w-full font-semibold uppercase tracking-[0.14em] break-words text-balance ${secondaryText}`}
              style={{
                fontFamily: getFontStack(state.fonts.ministryName),
                fontSize: `${ministrySize}px`,
                lineHeight: 1.3,
                ...getTextColorStyle(state.colors.ministryName),
              }}
            >
              {ministryName}
            </p>
          </DraggableLayer>
        ) : (
          isPreview && (
            <div
              className={`rounded border border-dashed px-3 py-1 text-xs uppercase ${placeholderClass}`}
            >
              Cơ quan chủ quản
            </div>
          )
        ))}

      {state.visibility.companyName &&
        (companyName ? (
          <DraggableLayer
            offset={state.offsets.companyName}
            mode={mode}
            previewScale={previewScale}
            label="Tên công ty"
            onChangeOffset={bindDrag('companyName')}
            className="w-full max-w-[468px]"
          >
            <p
              className={`w-full font-bold uppercase tracking-[0.08em] break-words text-balance ${primaryText}`}
              style={{
                fontFamily: getFontStack(state.fonts.companyName),
                fontSize: `${companySize}px`,
                lineHeight: companyTypo.lineHeight,
                ...getTextColorStyle(state.colors.companyName),
              }}
            >
              {companyName}
            </p>
          </DraggableLayer>
        ) : (
          isPreview && (
            <div
              className={`rounded border border-dashed px-3 py-1 text-xs uppercase ${placeholderClass}`}
            >
              Tên công ty
            </div>
          )
        ))}

      {state.visibility.departmentName &&
        (departmentName ? (
          <DraggableLayer
            offset={state.offsets.departmentName}
            mode={mode}
            previewScale={previewScale}
            label={departmentName}
            onChangeOffset={bindDrag('departmentName')}
            className="w-full max-w-[460px]"
          >
            <p
              className={`w-full font-medium tracking-[0.06em] break-words text-balance ${secondaryText}`}
              style={{
                fontFamily: getFontStack(state.fonts.departmentName),
                fontSize: `${departmentSize}px`,
                lineHeight: 1.35,
                ...getTextColorStyle(state.colors.departmentName),
              }}
            >
              {departmentName}
            </p>
          </DraggableLayer>
        ) : (
          isPreview && (
            <div
              className={`rounded border border-dashed px-3 py-1 text-xs ${placeholderClass}`}
            >
              Phòng ban / Đơn vị
            </div>
          )
        ))}
    </div>
  ) : null;

  const logoBlock = state.visibility.companyLogo
    ? activeLogo ? (
        <DraggableLayer
          offset={state.offsets.companyLogo}
          mode={mode}
          previewScale={previewScale}
          label="Logo công ty"
          onChangeOffset={bindDrag('companyLogo')}
          className="w-full flex"
        >
          <div
            className={`flex w-full items-center ${justifyLogoClass}`}
            style={{
              height: `${state.companyLogoHeight}px`,
            }}
          >
            <img
              src={activeLogo.dataUrl}
              alt={companyName || 'Logo công ty'}
              style={{
                maxWidth: `${Math.min(440, Math.round(state.companyLogoHeight * 3.4))}px`,
              }}
              className="max-h-full object-contain pointer-events-none"
            />
          </div>
        </DraggableLayer>
      ) : (
        isPreview && (
          <DraggableLayer
            offset={state.offsets.companyLogo}
            mode={mode}
            previewScale={previewScale}
            label="Logo công ty"
            onChangeOffset={bindDrag('companyLogo')}
          >
            <div
              className={`flex h-14 w-36 items-center justify-center rounded border border-dashed text-xs ${placeholderClass}`}
            >
              Logo công ty
            </div>
          </DraggableLayer>
        )
      )
    : null;

  const overallTransform =
    state.contentOffset.x !== 0 || state.contentOffset.y !== 0
      ? {
          transform: `translate(${state.contentOffset.x}px, ${state.contentOffset.y}px)`,
        }
      : undefined;

  const showBlockSurface =
    state.format === 'double' && hasActiveBlockSurface(state.panelASurface);

  return (
    <div
      className="relative shrink-0 overflow-hidden invitation-font-sans"
      style={{ width: PANEL_WIDTH, height: PANEL_HEIGHT }}
    >
      {background && (
        <PanelBackgroundLayer
          settings={background}
          textTheme={state.textTheme}
          overlayOpacity={state.overlayOpacity}
          spreadHalf={spreadHalf}
        />
      )}

      {/* Content layer strictly in exact required order */}
      <div
        className={`relative z-10 flex h-full w-full flex-col justify-center px-9 py-10 ${alignItemsClass}`}
        style={overallTransform}
      >
        <div
          className={`relative flex w-full flex-col justify-center gap-6 ${alignItemsClass} ${
            showBlockSurface ? 'rounded-2xl px-7 py-8' : 'px-2 py-2'
          }`}
        >
          {showBlockSurface && (
            <BlockSurfaceBackdrop surface={state.panelASurface} />
          )}

          {/* Top group: Ministry + Company Name & Company Logo (swappable order) */}
          {hasTopSection && (
            <div className={`relative z-10 flex w-full flex-col gap-3 ${alignItemsClass}`}>
              {state.headerOrder === 'logo-first' ? (
                <>
                  {logoBlock}
                  {headerTextsBlock}
                </>
              ) : (
                <>
                  {headerTextsBlock}
                  {logoBlock}
                </>
              )}
            </div>
          )}

          {/* Center focal group: Fixed line, Attendee name, Program title */}
          <div className={`relative z-10 flex w-full flex-col gap-3.5 ${alignItemsClass}`}>
          {/* Invitation Line (Fixed or Custom) */}
          {state.visibility.invitationLine &&
            (invitationLine ? (
              <DraggableLayer
                offset={state.offsets.invitationLine}
                mode={mode}
                previewScale={previewScale}
                label={invitationLine}
                onChangeOffset={bindDrag('invitationLine')}
              >
                <p
                  className={`font-medium tracking-[0.06em] ${mutedText}`}
                  style={{
                    fontFamily: getFontStack(state.fonts.invitationLine),
                    fontSize: `${invitationLineSize}px`,
                    lineHeight: 1.35,
                    ...getTextColorStyle(state.colors.invitationLine),
                  }}
                >
                  {invitationLine}
                </p>
              </DraggableLayer>
            ) : (
              isPreview && (
                <div
                  className={`rounded border border-dashed px-3 py-1 text-xs ${placeholderClass}`}
                >
                  Lời mở đầu
                </div>
              )
            ))}

          {/* Attendee Name (responsive typography + manual size override) */}
          {state.visibility.attendeeName &&
            (attendeeName ? (
              <DraggableLayer
                offset={state.offsets.attendeeName}
                mode={mode}
                previewScale={previewScale}
                label="Tên người tham dự"
                onChangeOffset={bindDrag('attendeeName')}
                className="w-full max-w-[460px]"
              >
                <h2
                  className={`w-full font-semibold break-words text-balance ${primaryText}`}
                  style={{
                    fontFamily: getFontStack(state.fonts.attendeeName),
                    fontSize: `${attendeeSize}px`,
                    lineHeight: attendeeTypo.lineHeight,
                    ...getTextColorStyle(state.colors.attendeeName),
                  }}
                >
                  {attendeeName}
                </h2>
              </DraggableLayer>
            ) : (
              isPreview && (
                <DraggableLayer
                  offset={state.offsets.attendeeName}
                  mode={mode}
                  previewScale={previewScale}
                  label="Tên người tham dự"
                  onChangeOffset={bindDrag('attendeeName')}
                >
                  <div
                    className={`rounded border border-dashed px-4 py-2 text-base ${placeholderClass}`}
                    style={{ fontFamily: getFontStack(state.fonts.attendeeName) }}
                  >
                    Tên người tham dự
                  </div>
                </DraggableLayer>
              )
            ))}

          {/* Selectable or Custom Attend Line */}
          {state.visibility.attendLine &&
            (attendLine ? (
              <DraggableLayer
                offset={state.offsets.attendLine}
                mode={mode}
                previewScale={previewScale}
                label={attendLine}
                onChangeOffset={bindDrag('attendLine')}
              >
                <p
                  className={`font-medium tracking-[0.06em] ${mutedText}`}
                  style={{
                    fontFamily: getFontStack(state.fonts.attendLine),
                    fontSize: `${attendLineSize}px`,
                    lineHeight: 1.35,
                    ...getTextColorStyle(state.colors.attendLine),
                  }}
                >
                  {attendLine}
                </p>
              </DraggableLayer>
            ) : (
              isPreview && (
                <div
                  className={`rounded border border-dashed px-3 py-1 text-xs ${placeholderClass}`}
                >
                  Lời dẫn tham dự
                </div>
              )
            ))}

          {/* Subtle divider when center elements and title are both shown */}
          {state.visibility.programTitle &&
            !state.visibility.attendLine &&
            (state.visibility.invitationLine || state.visibility.attendeeName) && (
              <div className={`my-1 w-16 border-t ${dividerColor}`} />
            )}

          {/* Program / Event Title (Text or Image mode) */}
          {state.visibility.programTitle && (
            <DraggableLayer
              offset={state.offsets.programTitle}
              mode={mode}
              previewScale={previewScale}
              label="Tên chương trình"
              onChangeOffset={bindDrag('programTitle')}
              className={`flex w-full max-w-[468px] flex-col ${alignItemsClass}`}
            >
              {state.titleMode === 'text' ? (
                programTitleText ? (
                  <h1
                    className={`w-full font-bold tracking-tight break-words text-balance ${primaryText}`}
                    style={{
                      fontFamily: getFontStack(state.fonts.programTitle),
                      fontSize: `${programTitleSize}px`,
                      lineHeight: titleTypo.lineHeight,
                      ...getTextColorStyle(state.colors.programTitle),
                    }}
                  >
                    {programTitleText}
                  </h1>
                ) : (
                  isPreview && (
                    <div
                      className={`rounded border border-dashed px-5 py-3 text-lg font-semibold ${placeholderClass}`}
                      style={{
                        fontFamily: getFontStack(state.fonts.programTitle),
                      }}
                    >
                      Tên chương trình
                    </div>
                  )
                )
              ) : state.programTitleImage ? (
                <div
                  className={`flex max-h-[168px] w-full items-center ${justifyLogoClass}`}
                >
                  <img
                    src={state.programTitleImage.dataUrl}
                    alt="Tiêu đề chương trình"
                    className="max-h-[168px] max-w-full object-contain pointer-events-none"
                  />
                </div>
              ) : (
                isPreview && (
                  <div
                    className={`flex h-24 w-64 items-center justify-center rounded border border-dashed text-xs ${placeholderClass}`}
                  >
                    Ảnh tiêu đề chương trình
                  </div>
                )
              )}
            </DraggableLayer>
          )}
        </div>

        {/* Bottom logistics group: Date & Time, Venue Name, Venue Address */}
        {(state.visibility.dateTime || state.visibility.venue) && (
          <div className={`relative z-10 flex w-full max-w-[460px] flex-col gap-3 ${alignItemsClass}`}>
            {/* Event Date and Time: Thứ (date style) | Giờ:phút (time style) | Ngày/Tháng/Năm (date style) */}
            {state.visibility.dateTime &&
              (hasDateTimeContent ? (
                <DraggableLayer
                  offset={state.offsets.dateTime}
                  mode={mode}
                  previewScale={previewScale}
                  label="Thời gian"
                  onChangeOffset={bindDrag('dateTime')}
                  className="w-full"
                >
                  <div
                    className={`flex w-full flex-wrap items-center ${justifyLogoClass} gap-x-2.5 gap-y-1 border-y py-2.5 font-semibold tracking-[0.04em] tabular-nums ${dividerColor} ${primaryText}`}
                  >
                    {dateTimeParts.weekday && (
                      <span style={datePartStyle}>{dateTimeParts.weekday}</span>
                    )}
                    {dateTimeParts.weekday &&
                      (dateTimeParts.time || dateTimeParts.dateFormatted) && (
                        <span className="opacity-50" style={datePartStyle}>
                          |
                        </span>
                      )}
                    {dateTimeParts.time && (
                      <span style={timePartStyle}>{dateTimeParts.time}</span>
                    )}
                    {dateTimeParts.time && dateTimeParts.dateFormatted && (
                      <span className="opacity-50" style={datePartStyle}>
                        |
                      </span>
                    )}
                    {dateTimeParts.dateFormatted && (
                      <span style={datePartStyle}>
                        {dateTimeParts.dateFormatted}
                      </span>
                    )}
                  </div>
                </DraggableLayer>
              ) : (
                isPreview && (
                  <DraggableLayer
                    offset={state.offsets.dateTime}
                    mode={mode}
                    previewScale={previewScale}
                    label="Thời gian"
                    onChangeOffset={bindDrag('dateTime')}
                  >
                    <div
                      className={`rounded border border-dashed px-3.5 py-1.5 text-xs ${placeholderClass}`}
                      style={{ fontFamily: getFontStack(state.fonts.dateTime) }}
                    >
                      Thứ | Giờ:phút | Ngày/Tháng/Năm
                    </div>
                  </DraggableLayer>
                )
              ))}

            {/* Venue Name + Venue Address */}
            {state.visibility.venue &&
              (hasVenueContent ? (
                <DraggableLayer
                  offset={state.offsets.venue}
                  mode={mode}
                  previewScale={previewScale}
                  label="Địa điểm"
                  onChangeOffset={bindDrag('venue')}
                  className="w-full"
                >
                  <div className="w-full space-y-1">
                    {venueName && (
                      <p
                        className={`font-semibold leading-snug break-words text-balance ${primaryText}`}
                        style={{
                          fontFamily: getFontStack(state.fonts.venueName),
                          fontSize: `${venueNameSize}px`,
                          ...getTextColorStyle(state.colors.venueName),
                        }}
                      >
                        {venueName}
                      </p>
                    )}
                    {venueAddress && (
                      <p
                        className={`leading-relaxed break-words text-balance ${secondaryText}`}
                        style={{
                          fontFamily: getFontStack(state.fonts.venueAddress),
                          fontSize: `${venueAddressSize}px`,
                          ...getTextColorStyle(state.colors.venueAddress),
                        }}
                      >
                        {venueAddress}
                      </p>
                    )}
                  </div>
                </DraggableLayer>
              ) : (
                isPreview && (
                  <DraggableLayer
                    offset={state.offsets.venue}
                    mode={mode}
                    previewScale={previewScale}
                    label="Địa điểm"
                    onChangeOffset={bindDrag('venue')}
                  >
                    <div className={`flex flex-col gap-1.5 ${alignItemsClass}`}>
                      <div
                        className={`rounded border border-dashed px-3 py-1 text-xs font-medium ${placeholderClass}`}
                        style={{ fontFamily: getFontStack(state.fonts.venueName) }}
                      >
                        Tên địa điểm
                      </div>
                      <div
                        className={`rounded border border-dashed px-3 py-0.5 text-[11px] ${placeholderClass}`}
                        style={{
                          fontFamily: getFontStack(state.fonts.venueAddress),
                        }}
                      >
                        Địa chỉ
                      </div>
                    </div>
                  </DraggableLayer>
                )
              ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
