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

interface LocalFontsContextValue {
  localFontFamilies: string[];
  isScanning: boolean;
  scanError: string | null;
  isSupported: boolean;
  scanLocalFonts: () => Promise<void>;
}

const LocalFontsContext = createContext<LocalFontsContextValue>({
  localFontFamilies: [],
  isScanning: false,
  scanError: null,
  isSupported: false,
  scanLocalFonts: async () => {},
});

export function LocalFontsProvider({ children }: { children: ReactNode }) {
  const [localFontFamilies, setLocalFontFamilies] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const isSupported = isLocalFontApiSupported();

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

  return (
    <LocalFontsContext.Provider
      value={{
        localFontFamilies,
        isScanning,
        scanError,
        isSupported,
        scanLocalFonts,
      }}
    >
      {children}
    </LocalFontsContext.Provider>
  );
}

export function useLocalFonts() {
  return useContext(LocalFontsContext);
}
