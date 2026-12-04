import type { FontOptionId } from '../config/fonts';

export type CardFormat = 'single' | 'double';

export type ActivePageTab = 'invitation' | 'birthday';

export type TextSourceMode = 'fixed' | 'custom';

export type LogoSourceMode = 'preset' | 'upload';

export type TitleMode = 'text' | 'image';

export type BackgroundFit = 'cover' | 'contain';

export type BackgroundPosition =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right';

export type BackgroundMode = 'shared' | 'separate';

export type TextTheme = 'dark' | 'light';

export type HeaderOrder = 'text-first' | 'logo-first';

export type ContentAlign = 'left' | 'center' | 'right';

export type ExportScale = 2 | 3;

export interface BlockOffset {
  x: number;
  y: number;
}

export type MovableBlockKey =
  | 'ministryName'
  | 'companyName'
  | 'departmentName'
  | 'companyLogo'
  | 'invitationLine'
  | 'attendeeName'
  | 'attendLine'
  | 'programTitle'
  | 'dateTime'
  | 'venue'
  | 'schedulePanel';

export type BlockOffsets = Record<MovableBlockKey, BlockOffset>;

export interface UploadedImage {
  dataUrl: string;
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
}

export type StrokeType = 'none' | 'solid' | 'gradient';

export interface TextStrokeSettings {
  enabled: boolean;
  color: string;
  width: number; // 0.5 to 3 px
}

export interface StrokeSettings {
  type: StrokeType;
  color: string; // hex or linear-gradient(...)
  width: number; // 1 to 10 px
  opacity: number; // 0 to 1
  inset?: number; // px from panel edge
}

export interface BackgroundSettings {
  image: UploadedImage | null;
  fit: BackgroundFit;
  position: BackgroundPosition;
  opacity: number; // 0.1 to 1
  scale: number; // 0.5 to 2 (50% to 200%)
  bgFill: string; // '' (default neutral) or hex or linear-gradient(...)
  stroke: StrokeSettings;
}

export type SurfaceBgType = 'none' | 'color' | 'gradient';
export type SurfaceOverlayType = 'none' | 'color' | 'gradient' | 'image';

export interface ContentBlockSurface {
  bgType: SurfaceBgType;
  bgColor: string; // hex or linear-gradient(...)
  bgOpacity: number; // 0 to 1
  overlayType: SurfaceOverlayType;
  overlayColor: string; // hex or linear-gradient(...)
  overlayImage: UploadedImage | null;
  overlayImageScale: number; // 0.5 to 2 (50% to 200%)
  overlayOpacity: number; // 0 to 1
  stroke: StrokeSettings;
}

export interface ScheduleItem {
  id: string;
  time: string; // HH:mm (24-hour)
  activity: string;
}

export type StickerLayer = 'back' | 'front';

export type PhotoFrameShape =
  | 'circle'
  | 'arch'
  | 'polaroid'
  | 'rounded'
  | 'double-luxe'
  | 'heart';

export interface PhotoFrameItem {
  id: string;
  shape: PhotoFrameShape;
  label: string;
  image: UploadedImage | null;
  x: number; // center X in logical artwork px
  y: number; // center Y in logical artwork px
  width: number; // logical width in px
  rotation: number; // degrees (-180 to 180)
  borderColor: string;
  borderWidth: number; // 0 to 16 px
  shadow: boolean;
  photoScale: number; // 1 to 2.5
  photoOffsetX: number; // -50 to 50 (%)
  photoOffsetY: number; // -50 to 50 (%)
  caption: string; // used by Polaroid frame
  layer: StickerLayer;
}

export interface StickerItem {
  id: string;
  assetId: string;
  label: string;
  src: string;
  x: number; // center X in logical artwork px
  y: number; // center Y in logical artwork px
  width: number; // logical width in px
  rotation: number; // degrees (-180 to 180)
  opacity: number; // 0.1 to 1
  flipX: boolean;
  layer: StickerLayer;
}

export interface VisibilityState {
  ministryName: boolean;
  companyName: boolean;
  departmentName: boolean;
  companyLogo: boolean;
  invitationLine: boolean;
  attendeeName: boolean;
  attendLine: boolean;
  programTitle: boolean;
  dateTime: boolean;
  venue: boolean;
  schedulePanel: boolean;
}

export interface FieldFonts {
  ministryName: FontOptionId;
  companyName: FontOptionId;
  departmentName: FontOptionId;
  invitationLine: FontOptionId;
  attendeeName: FontOptionId;
  attendLine: FontOptionId;
  programTitle: FontOptionId;
  dateTime: FontOptionId;
  eventTime: FontOptionId;
  venueName: FontOptionId;
  venueAddress: FontOptionId;
  scheduleHeading: FontOptionId;
  scheduleBody: FontOptionId;
}

/** Empty string means follow global Chữ tối / Chữ sáng theme */
export interface FieldColors {
  ministryName: string;
  companyName: string;
  departmentName: string;
  invitationLine: string;
  attendeeName: string;
  attendLine: string;
  programTitle: string;
  dateTime: string;
  eventTime: string;
  venueName: string;
  venueAddress: string;
  scheduleHeading: string;
  scheduleBody: string;
}

/** null means automatic responsive default size */
export interface FieldFontSizes {
  ministryName: number | null;
  companyName: number | null;
  departmentName: number | null;
  invitationLine: number | null;
  attendeeName: number | null;
  attendLine: number | null;
  programTitle: number | null;
  dateTime: number | null;
  eventTime: number | null;
  venueName: number | null;
  venueAddress: number | null;
  scheduleHeading: number | null;
  scheduleBody: number | null;
}

export interface InvitationState {
  format: CardFormat;

  // Content in exact card order
  headerOrder: HeaderOrder;

  ministryMode: TextSourceMode;
  customMinistryName: string;

  companyMode: TextSourceMode;
  companyName: string;
  customCompanyName: string;

  departmentMode: TextSourceMode;
  customDepartmentName: string;

  logoMode: LogoSourceMode;
  companyLogo: UploadedImage | null; // active preset logo
  customCompanyLogo: UploadedImage | null; // user-uploaded logo
  companyLogoHeight: number; // 40 to 150 px (aspect ratio preserved)

  invitationLineMode: TextSourceMode;
  customInvitationLine: string;

  attendeeName: string;

  attendLineMode: TextSourceMode;
  attendLineText: AttendLineOption;
  customAttendLine: string;

  titleMode: TitleMode;
  programTitleText: string;
  programTitleImage: UploadedImage | null;

  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:mm (24h)

  venueName: string;
  venueAddress: string;

  // Panel B schedule (double-panel)
  scheduleItems: ScheduleItem[];

  // Backgrounds
  backgroundMode: BackgroundMode;
  sharedBackground: BackgroundSettings;
  panelABackground: BackgroundSettings;
  panelBBackground: BackgroundSettings;

  // Double-panel per-block background & overlay surfaces
  panelASurface: ContentBlockSurface;
  panelBSurface: ContentBlockSurface;

  // Readability over custom backgrounds
  textTheme: TextTheme;
  overlayOpacity: number; // 0 to 0.6

  // Per-line font, size & color selections
  fonts: FieldFonts;
  colors: FieldColors;
  fontSizes: FieldFontSizes;

  // Optional text strokes for Date (Weekday + Date) and Time (HH:mm)
  dateTimeStroke: TextStrokeSettings;
  eventTimeStroke: TextStrokeSettings;

  // Free positioning & alignment to fit any background artwork
  contentAlign: ContentAlign;
  contentOffset: BlockOffset;
  offsets: BlockOffsets;

  // Visibility toggles
  visibility: VisibilityState;

  // Decorative draggable stickers / assets
  stickers: StickerItem[];

  // Draggable photo frames for user photos
  photoFrames: PhotoFrameItem[];
}

export const FIXED_MINISTRY_NAME = 'BỘ CÔNG AN';
export const FIXED_COMPANY_NAME =
  'TỔNG CÔNG TY CÔNG NGHỆ CÔNG NGHIỆP TOÀN CẦU';
export const FIXED_DEPARTMENT_NAME = 'Phòng Phát triển Dự án 2';
export const FIXED_INVITATION_LINE = 'Trân trọng kính mời';
export const ATTEND_LINE_OPTIONS = [
  'Tham dự',
  'Đến tham dự',
  'Tới tham dự',
  'Tham dự chương trình',
] as const;
export type AttendLineOption = (typeof ATTEND_LINE_OPTIONS)[number];
export const FIXED_ATTEND_LINE: AttendLineOption = 'Tham dự';
export const FIXED_SCHEDULE_HEADING = 'Nội dung chương trình';

// Base logical dimensions for a single panel (A5-like portrait proportion)
export const PANEL_WIDTH = 560;
export const PANEL_HEIGHT = 792;

export const INITIAL_TEXT_STROKE: TextStrokeSettings = {
  enabled: false,
  color: '#000000',
  width: 1,
};

export const INITIAL_CARD_STROKE: StrokeSettings = {
  type: 'none',
  color: '#d4af37',
  width: 2,
  opacity: 0.9,
  inset: 16,
};

export const INITIAL_BLOCK_STROKE: StrokeSettings = {
  type: 'none',
  color: '#d4af37',
  width: 2,
  opacity: 0.9,
  inset: 0,
};

export const INITIAL_BACKGROUND: BackgroundSettings = {
  image: null,
  fit: 'cover',
  position: 'center',
  opacity: 1,
  scale: 1,
  bgFill: '',
  stroke: { ...INITIAL_CARD_STROKE },
};

export const INITIAL_BLOCK_SURFACE: ContentBlockSurface = {
  bgType: 'none',
  bgColor: '#ffffff',
  bgOpacity: 0.85,
  overlayType: 'none',
  overlayColor: '#000000',
  overlayImage: null,
  overlayImageScale: 1,
  overlayOpacity: 0.25,
  stroke: { ...INITIAL_BLOCK_STROKE },
};

export const DEFAULT_FIELD_FONTS: FieldFonts = {
  ministryName: 'mona-sans',
  companyName: 'mona-sans',
  departmentName: 'mona-sans',
  invitationLine: 'be-vietnam-pro',
  attendeeName: 'source-serif-4',
  attendLine: 'be-vietnam-pro',
  programTitle: 'source-serif-4',
  dateTime: 'be-vietnam-pro',
  eventTime: 'be-vietnam-pro',
  venueName: 'be-vietnam-pro',
  venueAddress: 'be-vietnam-pro',
  scheduleHeading: 'source-serif-4',
  scheduleBody: 'be-vietnam-pro',
};

export const DEFAULT_FIELD_COLORS: FieldColors = {
  ministryName: '',
  companyName: '',
  departmentName: '',
  invitationLine: '',
  attendeeName: '',
  attendLine: '',
  programTitle: '',
  dateTime: '',
  eventTime: '',
  venueName: '',
  venueAddress: '',
  scheduleHeading: '',
  scheduleBody: '',
};

export const DEFAULT_FIELD_FONT_SIZES: FieldFontSizes = {
  ministryName: null,
  companyName: null,
  departmentName: null,
  invitationLine: null,
  attendeeName: null,
  attendLine: null,
  programTitle: null,
  dateTime: null,
  eventTime: null,
  venueName: null,
  venueAddress: null,
  scheduleHeading: null,
  scheduleBody: null,
};

export const DEFAULT_BLOCK_OFFSETS: BlockOffsets = {
  ministryName: { x: 0, y: 0 },
  companyName: { x: 0, y: 0 },
  departmentName: { x: 0, y: 0 },
  companyLogo: { x: 0, y: 0 },
  invitationLine: { x: 0, y: 0 },
  attendeeName: { x: 0, y: 0 },
  attendLine: { x: 0, y: 0 },
  programTitle: { x: 0, y: 0 },
  dateTime: { x: 0, y: 0 },
  venue: { x: 0, y: 0 },
  schedulePanel: { x: 0, y: 0 },
};

export const DEFAULT_LOGO_HEIGHT = 76;

export const INITIAL_INVITATION_STATE: InvitationState = {
  format: 'single',
  headerOrder: 'text-first',
  ministryMode: 'fixed',
  customMinistryName: '',
  companyMode: 'fixed',
  companyName: FIXED_COMPANY_NAME,
  customCompanyName: '',
  departmentMode: 'fixed',
  customDepartmentName: '',
  logoMode: 'preset',
  companyLogo: null,
  customCompanyLogo: null,
  companyLogoHeight: DEFAULT_LOGO_HEIGHT,
  invitationLineMode: 'fixed',
  customInvitationLine: '',
  attendeeName: '',
  attendLineMode: 'fixed',
  attendLineText: FIXED_ATTEND_LINE,
  customAttendLine: '',
  titleMode: 'text',
  programTitleText: '',
  programTitleImage: null,
  eventDate: '',
  eventTime: '',
  venueName: '',
  venueAddress: '',
  scheduleItems: [],
  backgroundMode: 'shared',
  sharedBackground: { ...INITIAL_BACKGROUND },
  panelABackground: { ...INITIAL_BACKGROUND },
  panelBBackground: { ...INITIAL_BACKGROUND },
  panelASurface: { ...INITIAL_BLOCK_SURFACE },
  panelBSurface: { ...INITIAL_BLOCK_SURFACE },
  textTheme: 'dark',
  overlayOpacity: 0,
  fonts: { ...DEFAULT_FIELD_FONTS },
  colors: { ...DEFAULT_FIELD_COLORS },
  fontSizes: { ...DEFAULT_FIELD_FONT_SIZES },
  dateTimeStroke: { ...INITIAL_TEXT_STROKE },
  eventTimeStroke: { ...INITIAL_TEXT_STROKE },
  contentAlign: 'center',
  contentOffset: { x: 0, y: 0 },
  offsets: {
    ministryName: { x: 0, y: 0 },
    companyName: { x: 0, y: 0 },
    departmentName: { x: 0, y: 0 },
    companyLogo: { x: 0, y: 0 },
    invitationLine: { x: 0, y: 0 },
    attendeeName: { x: 0, y: 0 },
    attendLine: { x: 0, y: 0 },
    programTitle: { x: 0, y: 0 },
    dateTime: { x: 0, y: 0 },
    venue: { x: 0, y: 0 },
    schedulePanel: { x: 0, y: 0 },
  },
  visibility: {
    ministryName: true,
    companyName: true,
    departmentName: true,
    companyLogo: true,
    invitationLine: true,
    attendeeName: true,
    attendLine: true,
    programTitle: true,
    dateTime: true,
    venue: true,
    schedulePanel: true,
  },
  stickers: [],
  photoFrames: [],
};

export const INITIAL_BIRTHDAY_STATE: InvitationState = {
  ...INITIAL_INVITATION_STATE,
  stickers: [],
  photoFrames: [],
  ministryMode: 'custom',
  customMinistryName: '',
  companyMode: 'custom',
  companyName: '',
  customCompanyName: '',
  departmentMode: 'custom',
  customDepartmentName: '',
  invitationLineMode: 'custom',
  customInvitationLine: '',
  attendLineMode: 'custom',
  customAttendLine: '',
  sharedBackground: { ...INITIAL_BACKGROUND, stroke: { ...INITIAL_CARD_STROKE } },
  panelABackground: { ...INITIAL_BACKGROUND, stroke: { ...INITIAL_CARD_STROKE } },
  panelBBackground: { ...INITIAL_BACKGROUND, stroke: { ...INITIAL_CARD_STROKE } },
  panelASurface: { ...INITIAL_BLOCK_SURFACE, stroke: { ...INITIAL_BLOCK_STROKE } },
  panelBSurface: { ...INITIAL_BLOCK_SURFACE, stroke: { ...INITIAL_BLOCK_STROKE } },
  fonts: { ...DEFAULT_FIELD_FONTS },
  colors: { ...DEFAULT_FIELD_COLORS },
  fontSizes: { ...DEFAULT_FIELD_FONT_SIZES },
  dateTimeStroke: { ...INITIAL_TEXT_STROKE },
  eventTimeStroke: { ...INITIAL_TEXT_STROKE },
  contentOffset: { x: 0, y: 0 },
  offsets: {
    ministryName: { x: 0, y: 0 },
    companyName: { x: 0, y: 0 },
    departmentName: { x: 0, y: 0 },
    companyLogo: { x: 0, y: 0 },
    invitationLine: { x: 0, y: 0 },
    attendeeName: { x: 0, y: 0 },
    attendLine: { x: 0, y: 0 },
    programTitle: { x: 0, y: 0 },
    dateTime: { x: 0, y: 0 },
    venue: { x: 0, y: 0 },
    schedulePanel: { x: 0, y: 0 },
  },
  visibility: {
    ministryName: true,
    companyName: true,
    departmentName: true,
    companyLogo: true,
    invitationLine: true,
    attendeeName: true,
    attendLine: true,
    programTitle: true,
    dateTime: true,
    venue: true,
    schedulePanel: true,
  },
};
