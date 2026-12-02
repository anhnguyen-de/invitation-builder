import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import {
  isLocalFontApiSupported,
  queryInstalledFontFamilies,
} from '../utils/localFonts';
import {
  GOOGLE_VIETNAMESE_FONTS,
  loadGoogleFont,
  parseGoogleFontInput,
} from '../utils/googleFonts';

interface LocalFontsContextValue {
  localFontFamilies: string[];
  isScanning: boolean;
  scanError: string | null;
  isSupported: boolean;
  scanLocalFonts: () => Promise<void>;

  customGoogleFonts: string[];
  isLoadingGoogleFont: boolean;
  googleFontError: string | null;
  googleFontSuccess: string | null;
  addGoogleFontFromInput: (rawInput: string) => Promise<string | null>;
}

const LocalFontsContext = createContext<LocalFontsContextValue>({
  localFontFamilies: [],
  isScanning: false,
  scanError: null,
  isSupported: false,
  scanLocalFonts: async () => {},
  customGoogleFonts: [],
  isLoadingGoogleFont: false,
  googleFontError: null,
  googleFontSuccess: null,
  addGoogleFontFromInput: async () => null,
});

export function LocalFontsProvider({ children }: { children: ReactNode }) {
  const [localFontFamilies, setLocalFontFamilies] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const isSupported = isLocalFontApiSupported();

  const [customGoogleFonts, setCustomGoogleFonts] = useState<string[]>([]);
  const [isLoadingGoogleFont, setIsLoadingGoogleFont] = useState(false);
  const [googleFontError, setGoogleFontError] = useState<string | null>(null);
  const [googleFontSuccess, setGoogleFontSuccess] = useState<string | null>(
    null,
  );

  const scanLocalFonts = useCallback(async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const families = await queryInstalledFontFamilies();
      setLocalFontFamilies(families);
    } catch (err) {
      setScanError(
        err instanceof Error
          ? err.message
          : 'Không thể quét font trên máy tính.',
      );
    } finally {
      setIsScanning(false);
    }
  }, []);

  const addGoogleFontFromInput = useCallback(
    async (rawInput: string): Promise<string | null> => {
      setGoogleFontError(null);
      setGoogleFontSuccess(null);

      const family = parseGoogleFontInput(rawInput);
      if (!family) {
        setGoogleFontError(
          'Vui lòng nhập tên font (VD: Playfair Display) hoặc dán link từ fonts.google.com/specimen/...',
        );
        return null;
      }

      setIsLoadingGoogleFont(true);
      try {
        await loadGoogleFont(family);

        const isBuiltInPreset = GOOGLE_VIETNAMESE_FONTS.some(
          (f) => f.family.toLowerCase() === family.toLowerCase(),
        );
        if (!isBuiltInPreset) {
          setCustomGoogleFonts((prev) =>
            prev.some((f) => f.toLowerCase() === family.toLowerCase())
              ? prev
              : [family, ...prev],
          );
        }

        setGoogleFontSuccess(
          `Đã nạp font "${family}" từ Google Fonts vào danh sách chọn.`,
        );
        return family;
      } catch (err) {
        setGoogleFontError(
          err instanceof Error
            ? err.message
            : 'Không thể tải font từ Google Fonts.',
        );
        return null;
      } finally {
        setIsLoadingGoogleFont(false);
      }
    },
    [],
  );

  return (
    <LocalFontsContext.Provider
      value={{
        localFontFamilies,
        isScanning,
        scanError,
        isSupported,
        scanLocalFonts,
        customGoogleFonts,
        isLoadingGoogleFont,
        googleFontError,
        googleFontSuccess,
        addGoogleFontFromInput,
      }}
    >
      {children}
    </LocalFontsContext.Provider>
  );
}

export function useLocalFonts() {
  return useContext(LocalFontsContext);
}
