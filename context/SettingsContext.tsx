import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useMemo,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./AuthContext";
import { SettingsContextType, AppSettings, SettingsAction } from "../types";

// Storage keys
const STORAGE_KEYS = {
  SETTINGS: "bible_focus_settings",
  THEME: "bible_focus_theme",
  NOTIFICATIONS: "bible_focus_notifications",
  PRIVACY: "bible_focus_privacy",
  ACCESSIBILITY: "bible_focus_accessibility",
  DATA_SYNC: "bible_focus_data_sync",
};

// Default settings
const defaultSettings: AppSettings = {
  userId: "",
  theme: "auto",
  language: "en",
  notifications: {
    enabled: true,
    focusReminders: true,
    dailyDevotional: true,
    weeklyProgress: true,
    prayerReminders: true,
    soundEnabled: true,
    vibrationEnabled: true,
  },
  privacy: {
    shareProgress: false,
    shareGarden: false,
    shareStats: false,
    allowAnalytics: true,
  },
  accessibility: {
    fontSize: "medium",
    highContrast: false,
    reduceMotion: false,
    screenReader: false,
  },
  dataSync: {
    autoSync: true,
    syncFrequency: "daily",
    lastSync: new Date(),
    offlineMode: false,
    dataRetention: 30,
  },
  lastUpdated: new Date(),
};

// Initial state
const initialState = {
  settings: null as AppSettings | null,
  loading: true,
  error: null as string | null,
};

// Reducer function
const settingsReducer = (
  state: typeof initialState,
  action: SettingsAction
): typeof initialState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_SETTINGS":
      return { ...state, settings: action.payload, loading: false };
    case "UPDATE_SETTINGS":
      return {
        ...state,
        settings: state.settings
          ? { ...state.settings, ...action.payload, lastUpdated: new Date() }
          : null,
      };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
};

// Create context
const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

// Custom hook
export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

// Provider component
interface SettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({
  children,
}) => {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(settingsReducer, initialState);

  // Load settings from storage
  const loadSettings = useCallback(async () => {
    try {
      const storedSettings = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        // Merge with defaults to ensure all properties exist
        const mergedSettings = { ...defaultSettings, ...parsedSettings };
        // Ensure userId is set correctly if user is available
        if (user) {
          mergedSettings.userId = user.id;
        }
        dispatch({ type: "SET_SETTINGS", payload: mergedSettings });
      } else {
        // Use default settings with current user ID if available
        const settingsWithUserId = {
          ...defaultSettings,
          userId: user?.id || "",
        };
        dispatch({ type: "SET_SETTINGS", payload: settingsWithUserId });
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
      const fallbackSettings = { ...defaultSettings, userId: user?.id || "" };
      dispatch({ type: "SET_SETTINGS", payload: fallbackSettings });
    }
  }, [user]);

  // Save settings to storage
  const saveSettings = useCallback(async (settings: AppSettings) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.SETTINGS,
        JSON.stringify(settings)
      );
    } catch (error) {
      console.error("Failed to save settings:", error);
      throw new Error("Failed to save settings");
    }
  }, []);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<SettingsContextType>(
    () => ({
      settings: state.settings,
      loading: state.loading,
      error: state.error,
      updateSettings: async (updates: Partial<AppSettings>) => {
        if (!state.settings) return;

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          // Optimistic update
          const newSettings = {
            ...state.settings,
            ...updates,
            lastUpdated: new Date(),
          };
          dispatch({ type: "UPDATE_SETTINGS", payload: updates });

          // Save to storage
          await saveSettings(newSettings);

          // TODO: Save to Firestore if user is authenticated
          // if (user) {
          //   await SettingsService.updateSettings(user.id, newSettings);
          // }
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to update settings";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      resetSettings: async () => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // Reset to defaults
          const resetSettings = { ...defaultSettings, userId: user?.id || "" };
          dispatch({ type: "SET_SETTINGS", payload: resetSettings });

          // Save to storage
          await saveSettings(resetSettings);

          // Clear storage
          await AsyncStorage.multiRemove([
            STORAGE_KEYS.THEME,
            STORAGE_KEYS.NOTIFICATIONS,
            STORAGE_KEYS.PRIVACY,
            STORAGE_KEYS.ACCESSIBILITY,
            STORAGE_KEYS.DATA_SYNC,
          ]);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to reset settings";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      exportData: async (): Promise<string> => {
        try {
          if (!state.settings) throw new Error("No settings to export");

          const exportData = {
            settings: state.settings,
            exportDate: new Date().toISOString(),
            version: "1.0.0",
          };

          return JSON.stringify(exportData, null, 2);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to export data";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      importData: async (data: string) => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });

          const parsedData = JSON.parse(data);
          if (!parsedData.settings) {
            throw new Error("Invalid data format");
          }

          // Validate and merge settings
          const importedSettings = {
            ...defaultSettings,
            ...parsedData.settings,
          };
          importedSettings.userId = user?.id || "";
          importedSettings.lastUpdated = new Date();

          dispatch({ type: "SET_SETTINGS", payload: importedSettings });
          await saveSettings(importedSettings);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to import data";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      clearData: async () => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // Clear all storage
          await AsyncStorage.multiRemove([
            STORAGE_KEYS.SETTINGS,
            STORAGE_KEYS.THEME,
            STORAGE_KEYS.NOTIFICATIONS,
            STORAGE_KEYS.PRIVACY,
            STORAGE_KEYS.ACCESSIBILITY,
            STORAGE_KEYS.DATA_SYNC,
          ]);

          // Reset to defaults
          const resetSettings = { ...defaultSettings, userId: user?.id || "" };
          dispatch({ type: "SET_SETTINGS", payload: resetSettings });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to clear data";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
    }),
    [state.settings, state.loading, state.error, user, saveSettings]
  );

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Update settings when user changes
  useEffect(() => {
    if (user && state.settings && state.settings.userId !== user.id) {
      const updatedSettings = { ...state.settings, userId: user.id };
      dispatch({ type: "SET_SETTINGS", payload: updatedSettings });
      saveSettings(updatedSettings).catch(console.error);
    }
  }, [user, saveSettings]);

  // Auto-save settings when they change
  useEffect(() => {
    if (state.settings && !state.loading) {
      saveSettings(state.settings).catch(console.error);
    }
  }, [state.loading, saveSettings]);

  // Apply theme changes
  useEffect(() => {
    if (state.settings?.theme) {
      // TODO: Apply theme to app
      console.log("Applying theme:", state.settings.theme);
    }
  }, [state.settings?.theme]);

  // Apply accessibility settings
  useEffect(() => {
    if (state.settings?.accessibility) {
      // TODO: Apply accessibility settings
      console.log(
        "Applying accessibility settings:",
        state.settings.accessibility
      );
    }
  }, [state.settings?.accessibility]);

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};
