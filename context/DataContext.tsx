import React, { createContext, useContext, useEffect, useReducer, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { DataContextType, BibleVerse, Devotional, BibleStudy, UserAnalytics, DataAction } from '../types';

// Storage keys
const STORAGE_KEYS = {
  BIBLE_DATA: 'bible_focus_bible_data',
  DEVOTIONALS: 'bible_focus_devotionals',
  STUDIES: 'bible_focus_studies',
  ANALYTICS: 'bible_focus_analytics',
  OFFLINE_DATA: 'bible_focus_offline_data',
  LAST_SYNC: 'bible_focus_last_sync',
};

// Initial state
const initialState = {
  bibleData: {
    verses: [] as BibleVerse[],
    devotionals: [] as Devotional[],
    studies: [] as BibleStudy[],
  },
  analytics: null as UserAnalytics | null,
  offlineData: {} as Record<string, any>,
  loading: false,
  error: null as string | null,
};

// Reducer function
const dataReducer = (state: typeof initialState, action: DataAction): typeof initialState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_BIBLE_DATA':
      return { ...state, bibleData: action.payload };
    case 'SET_ANALYTICS':
      return { ...state, analytics: action.payload };
    case 'UPDATE_ANALYTICS':
      return {
        ...state,
        analytics: state.analytics ? { ...state.analytics, ...action.payload } : null,
      };
    case 'SET_OFFLINE_DATA':
      return {
        ...state,
        offlineData: { ...state.offlineData, [action.payload.key]: action.payload.data },
      };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

// Create context
const DataContext = createContext<DataContextType | undefined>(undefined);

// Custom hook
export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

// Provider component
interface DataProviderProps {
  children: React.ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(dataReducer, initialState);

  // Load data from storage
  const loadFromStorage = useCallback(async () => {
    try {
      const [bibleData, devotionals, studies, analytics, offlineData, lastSync] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.BIBLE_DATA),
        AsyncStorage.getItem(STORAGE_KEYS.DEVOTIONALS),
        AsyncStorage.getItem(STORAGE_KEYS.STUDIES),
        AsyncStorage.getItem(STORAGE_KEYS.ANALYTICS),
        AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_DATA),
        AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC),
      ]);

      if (bibleData) {
        const parsedBibleData = JSON.parse(bibleData);
        dispatch({ type: 'SET_BIBLE_DATA', payload: { ...state.bibleData, ...parsedBibleData } });
      }

      if (devotionals) {
        const parsedDevotionals = JSON.parse(devotionals);
        dispatch({
          type: 'SET_BIBLE_DATA',
          payload: { ...state.bibleData, devotionals: parsedDevotionals },
        });
      }

      if (studies) {
        const parsedStudies = JSON.parse(studies);
        dispatch({
          type: 'SET_BIBLE_DATA',
          payload: { ...state.bibleData, studies: parsedStudies },
        });
      }

      if (analytics) {
        const parsedAnalytics = JSON.parse(analytics);
        dispatch({ type: 'SET_ANALYTICS', payload: parsedAnalytics });
      }

      if (offlineData) {
        const parsedOfflineData = JSON.parse(offlineData);
        Object.entries(parsedOfflineData).forEach(([key, data]) => {
          dispatch({ type: 'SET_OFFLINE_DATA', payload: { key, data } });
        });
      }
    } catch (error) {
      console.error('Failed to load data from storage:', error);
    }
  }, []);

  // Save data to storage
  const saveToStorage = useCallback(async (key: string, data: any) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save data to storage:', error);
      throw new Error('Failed to save data');
    }
  }, []);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<DataContextType>(() => ({
    bibleData: state.bibleData,
    analytics: state.analytics,
    offlineData: state.offlineData,
    loading: state.loading,
    error: state.error,
    syncData: async () => {
      if (!user) return;
      
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'CLEAR_ERROR' });

        // TODO: Implement DataService.syncData
        // const syncedData = await DataService.syncData(user.id);
        
        // Update local state with synced data
        // dispatch({ type: 'SET_BIBLE_DATA', payload: syncedData.bibleData });
        // dispatch({ type: 'SET_ANALYTICS', payload: syncedData.analytics });
        
        // Save to storage
        await saveToStorage(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
        
        console.log('Data sync completed');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to sync data';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        throw error;
      }
    },
    getVerse: async (book: string, chapter: number, verse: number): Promise<BibleVerse> => {
      try {
        // First check offline data
        const offlineKey = `verse_${book}_${chapter}_${verse}`;
        if (state.offlineData[offlineKey]) {
          return state.offlineData[offlineKey];
        }

        // TODO: Implement DataService.getVerse
        // const verseData = await DataService.getVerse(book, chapter, verse);
        
        // Mock verse for now
        const mockVerse: BibleVerse = {
          id: `${book}_${chapter}_${verse}`,
          book,
          chapter,
          verse,
          text: `This is a mock verse from ${book} ${chapter}:${verse}`,
          translation: 'NIV',
          language: 'en',
          tags: ['mock', 'placeholder'],
          themes: ['faith', 'hope'],
        };

        // Save to offline storage
        await contextValue.saveOffline(offlineKey, mockVerse);
        
        return mockVerse;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to get verse';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        throw error;
      }
    },
    searchBible: async (query: string): Promise<BibleVerse[]> => {
      try {
        // TODO: Implement DataService.searchBible
        // const results = await DataService.searchBible(query);
        
        // Mock search results
        const mockResults: BibleVerse[] = [
          {
            id: 'search_1',
            book: 'John',
            chapter: 3,
            verse: 16,
            text: 'For God so loved the world...',
            translation: 'NIV',
            language: 'en',
            tags: ['love', 'salvation'],
            themes: ['salvation', 'love'],
          },
        ];

        return mockResults;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to search Bible';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        throw error;
      }
    },
    getDevotional: async (id: string): Promise<Devotional> => {
      try {
        // First check offline data
        if (state.offlineData[`devotional_${id}`]) {
          return state.offlineData[`devotional_${id}`];
        }

        // TODO: Implement DataService.getDevotional
        // const devotional = await DataService.getDevotional(id);
        
        // Mock devotional for now
        const mockDevotional: Devotional = {
          id,
          title: 'Daily Devotional',
          content: 'This is a mock devotional content...',
          author: 'Bible Focus Team',
          scripture: ['John 3:16'],
          category: 'daily',
          tags: ['faith', 'daily'],
          duration: 5,
          difficulty: 'beginner',
          createdAt: new Date(),
          updatedAt: new Date(),
          isPremium: false,
        };

        // Save to offline storage
        await contextValue.saveOffline(`devotional_${id}`, mockDevotional);
        
        return mockDevotional;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to get devotional';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        throw error;
      }
    },
    getStudy: async (id: string): Promise<BibleStudy> => {
      try {
        // First check offline data
        if (state.offlineData[`study_${id}`]) {
          return state.offlineData[`study_${id}`];
        }

        // TODO: Implement DataService.getStudy
        // const study = await DataService.getStudy(id);
        
        // Mock study for now
        const mockStudy: BibleStudy = {
          id,
          title: 'Bible Study',
          description: 'This is a mock Bible study...',
          verses: [],
          questions: [],
          notes: 'Study notes...',
          duration: 15,
          category: 'study',
          tags: ['study', 'learning'],
          difficulty: 'intermediate',
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        // Save to offline storage
        await contextValue.saveOffline(`study_${id}`, mockStudy);
        
        return mockStudy;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to get study';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        throw error;
      }
    },
    updateAnalytics: async (updates: Partial<UserAnalytics>) => {
      if (!user) return;
      
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        
        // Optimistic update
        dispatch({ type: 'UPDATE_ANALYTICS', payload: updates });
        
        // Save to storage
        if (state.analytics) {
          const updatedAnalytics = { ...state.analytics, ...updates, lastUpdated: new Date() };
          await saveToStorage(STORAGE_KEYS.ANALYTICS, updatedAnalytics);
        }
        
        // TODO: Save to Firestore
        // await DataService.updateAnalytics(user.id, updates);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to update analytics';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        throw error;
      }
    },
    saveOffline: async (key: string, data: any) => {
      try {
        // Update local state
        dispatch({ type: 'SET_OFFLINE_DATA', payload: { key, data } });
        
        // Save to storage
        const currentOfflineData = { ...state.offlineData, [key]: data };
        await saveToStorage(STORAGE_KEYS.OFFLINE_DATA, currentOfflineData);
      } catch (error) {
        console.error('Failed to save offline data:', error);
        throw error;
      }
    },
    getOffline: async (key: string): Promise<any> => {
      return state.offlineData[key] || null;
    },
  }), [state.bibleData, state.analytics, state.offlineData, state.loading, state.error, user, saveToStorage]);

  // Load data on mount
  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // Auto-sync data periodically
  useEffect(() => {
    if (!user) return;

    const syncInterval = setInterval(() => {
      contextValue.syncData().catch(console.error);
    }, 24 * 60 * 60 * 1000); // Every 24 hours

    return () => clearInterval(syncInterval);
  }, [user, contextValue]);

  // Initialize analytics for new users
  useEffect(() => {
    if (user && !state.analytics) {
      const initialAnalytics: UserAnalytics = {
        userId: user.id,
        focusTime: { daily: 0, weekly: 0, monthly: 0, total: 0 },
        sessions: { completed: 0, interrupted: 0, averageLength: 0, bestStreak: 0 },
        spiritualGrowth: { prayerFrequency: 0, devotionalCompletion: 0, bibleStudyTime: 0, gardenProgress: 0 },
        lastUpdated: new Date(),
      };
      
      dispatch({ type: 'SET_ANALYTICS', payload: initialAnalytics });
      saveToStorage(STORAGE_KEYS.ANALYTICS, initialAnalytics).catch(console.error);
    }
  }, [user, state.analytics, saveToStorage]);

  return (
    <DataContext.Provider value={contextValue}>
      {children}
    </DataContext.Provider>
  );
};
