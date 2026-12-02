import type { FontOptionId } from '../config/fonts';

export type CardFormat = 'single' | 'double';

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

export type ExportScale = 2 | 3;

export interface UploadedImage {
  dataUrl: string;
  fileName: string;
  mimeType: string;
  width: number;
  height: number;
}

export interface BackgroundSettings {
  image: UploadedImage | null;
  fit: BackgroundFit;
  position: BackgroundPosition;
}

export interface ScheduleItem {
  id: string;
  time: string; // HH:mm (24-hour)
  activity: string;
}

export interface VisibilityState {
  companyName: boolean;
  companyLogo: boolean;
  invitationLine: boolean;
  attendeeName: boolean;
  programTitle: boolean;
  dateTime: boolean;
  venue: boolean;
  schedulePanel: boolean;
}

export interface FieldFonts {
  companyName: FontOptionId;
  invitationLine: FontOptionId;
  attendeeName: FontOptionId;
  programTitle: FontOptionId;
  dateTime: FontOptionId;
  venueName: FontOptionId;
  venueAddress: FontOptionId;
  scheduleHeading: FontOptionId;
  scheduleBody: FontOptionId;
}

/** Empty string means follow global Chữ tối / Chữ sáng theme */
export interface FieldColors {
  companyName: string;
  invitationLine: string;
  attendeeName: string;
  programTitle: string;
  dateTime: string;
  venueName: string;
  venueAddress: string;
  scheduleHeading: string;
  scheduleBody: string;
}

export interface InvitationState {
  format: CardFormat;

  // Content in exact card order
  companyName: string;
  companyLogo: UploadedImage | null;
  companyLogoHeight: number; // 40 to 150 px (aspect ratio preserved)
  // Fixed line: "Trân trọng kính mời"
  attendeeName: string;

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

  // Readability over custom backgrounds
  textTheme: TextTheme;
  overlayOpacity: number; // 0 to 0.6

  // Per-line font & color selections
  fonts: FieldFonts;
  colors: FieldColors;

  // Visibility toggles
  visibility: VisibilityState;
}

export const FIXED_INVITATION_LINE = 'Trân trọng kính mời';
export const FIXED_SCHEDULE_HEADING = 'Nội dung chương trình';

// Base logical dimensions for a single panel (A5-like portrait proportion)
export const PANEL_WIDTH = 560;
export const PANEL_HEIGHT = 792;

export const INITIAL_BACKGROUND: BackgroundSettings = {
  image: null,
  fit: 'cover',
  position: 'center',
};

export const DEFAULT_FIELD_FONTS: FieldFonts = {
  companyName: 'be-vietnam-pro',
  invitationLine: 'be-vietnam-pro',
  attendeeName: 'source-serif-4',
  programTitle: 'source-serif-4',
  dateTime: 'be-vietnam-pro',
  venueName: 'be-vietnam-pro',
  venueAddress: 'be-vietnam-pro',
  scheduleHeading: 'source-serif-4',
  scheduleBody: 'be-vietnam-pro',
};

export const DEFAULT_FIELD_COLORS: FieldColors = {
  companyName: '',
  invitationLine: '',
  attendeeName: '',
  programTitle: '',
  dateTime: '',
  venueName: '',
  venueAddress: '',
  scheduleHeading: '',
  scheduleBody: '',
};

export const DEFAULT_LOGO_HEIGHT = 76;

export const INITIAL_INVITATION_STATE: InvitationState = {
  format: 'single',
  companyName: '',
  companyLogo: null,
  companyLogoHeight: DEFAULT_LOGO_HEIGHT,
  attendeeName: '',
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
  textTheme: 'dark',
  overlayOpacity: 0,
  fonts: { ...DEFAULT_FIELD_FONTS },
  colors: { ...DEFAULT_FIELD_COLORS },
  visibility: {
    companyName: true,
    companyLogo: true,
    invitationLine: true,
    attendeeName: true,
    programTitle: true,
    dateTime: true,
    venue: true,
    schedulePanel: true,
  },
};
