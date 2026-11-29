import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { DEFAULT_LANGUAGE, LanguageCode, isLanguageCode } from "@/i18n/languages";

interface LanguageState {
    language: LanguageCode;
    hydrated: boolean;
}

const STORAGE_KEY = "touhfaye_language";

const initialState: LanguageState = {
    language: DEFAULT_LANGUAGE,
    hydrated: false,
};

const languageSlice = createSlice({
    name: "language",
    initialState,
    reducers: {
        hydrateLanguage: (state, action: PayloadAction<LanguageCode>) => {
            state.language = action.payload;
            state.hydrated = true;
        },
        setLanguage: (state, action: PayloadAction<LanguageCode>) => {
            state.language = action.payload;
            try {
                localStorage.setItem(STORAGE_KEY, action.payload);
            } catch {
                /* localStorage unavailable (private mode, etc.) — ignore */
            }
        },
    },
});

// Bangla is the default when no preference is stored yet, per the feature's
// spec — mirrors loadFavoritesFromStorage()'s try/catch-and-fall-back shape.
export const loadLanguageFromStorage = (): LanguageCode => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return isLanguageCode(raw) ? raw : DEFAULT_LANGUAGE;
    } catch {
        return DEFAULT_LANGUAGE;
    }
};

export const { hydrateLanguage, setLanguage } = languageSlice.actions;
export default languageSlice.reducer;
