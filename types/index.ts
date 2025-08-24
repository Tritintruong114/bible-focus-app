// Core User Types
export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: Date;
  lastLoginAt: Date;
  subscriptionStatus: "free" | "premium" | "pro";
  subscriptionExpiresAt?: Date;
  profilePicture?: string;
  timezone: string;
  language: "en" | "vi" | "es" | "fr" | "de";
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: "light" | "dark" | "auto";
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  accessibility: AccessibilitySettings;
}

export interface NotificationSettings {
  enabled: boolean;
  focusReminders: boolean;
  dailyDevotional: boolean;
  weeklyProgress: boolean;
  prayerReminders: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export interface PrivacySettings {
  shareProgress: boolean;
  shareGarden: boolean;
  shareStats: boolean;
  allowAnalytics: boolean;
}

export interface AccessibilitySettings {
  fontSize: "small" | "medium" | "large";
  highContrast: boolean;
  reduceMotion: boolean;
  screenReader: boolean;
}

// Timer Types
export interface TimerSession {
  id: string;
  userId: string;
  duration: number; // in minutes
  scripture?: string;
  focus: string;
  createdAt: Date;
  startedAt?: Date;
  pausedAt?: Date;
  completedAt?: Date;
  interruptedAt?: Date;
  status: "pending" | "active" | "paused" | "completed" | "interrupted";
  tags: string[];
  notes?: string;
}

export interface TimerStats {
  userId: string;
  totalSessions: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  averageSessionLength: number;
  lastSessionDate?: Date;
  weeklyGoal: number;
  weeklyProgress: number;
  monthlyGoal: number;
  monthlyProgress: number;
  lastUpdated: Date;
}

export interface TimerState {
  isRunning: boolean;
  timeRemaining: number; // in seconds
  currentSession: TimerSession | null;
  isPaused: boolean;
  focus: string;
  scripture: string;
  tags: string[];
  presetDurations: number[];
  customDuration: number;
}

// Garden Types
export interface GardenItem {
  id: string;
  userId: string;
  type: "flower" | "tree" | "fruit" | "herb" | "special";
  name: string;
  description: string;
  level: number;
  experience: number;
  experienceToNext: number;
  health: number;
  maxHealth: number;
  waterLevel: number;
  lastWatered: Date;
  plantedAt: Date;
  harvestedAt?: Date;
  position: { x: number; y: number };
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  effects: GardenItemEffect[];
  isWithered: boolean;
}

export interface GardenItemEffect {
  type: "prayer" | "focus" | "wisdom" | "peace" | "strength";
  value: number;
  duration: number;
  description: string;
}

export interface ChurchProgression {
  userId: string;
  level: number;
  experience: number;
  experienceToNext: number;
  title: string;
  achievements: Achievement[];
  blessings: Blessing[];
  lastPrayer: Date;
  prayerStreak: number;
  longestPrayerStreak: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Date;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
}

export interface Blessing {
  id: string;
  name: string;
  description: string;
  effect: string;
  duration: number;
  activatedAt: Date;
  expiresAt: Date;
}

export interface InventoryItem {
  id: string;
  userId: string;
  type: "seed" | "water" | "fertilizer" | "tool" | "special";
  name: string;
  description: string;
  quantity: number;
  maxQuantity: number;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  effects: InventoryItemEffect[];
  obtainedAt: Date;
}

export interface InventoryItemEffect {
  type: "growth" | "health" | "experience" | "blessing";
  value: number;
  description: string;
}

// Token Types
export interface FaithToken {
  id: string;
  userId: string;
  type: "prayer" | "focus" | "devotional" | "achievement" | "blessing";
  amount: number;
  description: string;
  earnedAt: Date;
  expiresAt?: Date;
  source: string;
  multiplier: number;
}

export interface TokenTransaction {
  id: string;
  userId: string;
  type: "earn" | "spend" | "gift" | "bonus" | "penalty";
  amount: number;
  balance: number;
  description: string;
  timestamp: Date;
  category: string;
  metadata?: Record<string, any>;
}

export interface TokenBalance {
  userId: string;
  totalEarned: number;
  totalSpent: number;
  currentBalance: number;
  lifetimeBalance: number;
  lastUpdated: Date;
  dailyEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
}

// Bible Data Types
export interface BibleVerse {
  id: string;
  book: string;
  chapter: number;
  verse: number;
  text: string;
  translation: string;
  language: string;
  tags: string[];
  themes: string[];
}

export interface Devotional {
  id: string;
  title: string;
  content: string;
  author: string;
  scripture: string[];
  category: string;
  tags: string[];
  duration: number; // in minutes
  difficulty: "beginner" | "intermediate" | "advanced";
  createdAt: Date;
  updatedAt: Date;
  isPremium: boolean;
}

export interface BibleStudy {
  id: string;
  title: string;
  description: string;
  verses: BibleVerse[];
  questions: StudyQuestion[];
  notes: string;
  duration: number;
  category: string;
  tags: string[];
  difficulty: "beginner" | "intermediate" | "advanced";
  createdAt: Date;
  updatedAt: Date;
}

export interface StudyQuestion {
  id: string;
  question: string;
  type: "reflection" | "application" | "interpretation" | "personal";
  answer?: string;
  answeredAt?: Date;
}

// Analytics Types
export interface UserAnalytics {
  userId: string;
  focusTime: {
    daily: number;
    weekly: number;
    monthly: number;
    total: number;
  };
  sessions: {
    completed: number;
    interrupted: number;
    averageLength: number;
    bestStreak: number;
  };
  spiritualGrowth: {
    prayerFrequency: number;
    devotionalCompletion: number;
    bibleStudyTime: number;
    gardenProgress: number;
  };
  lastUpdated: Date;
}

// App Settings Types
export interface AppSettings {
  userId: string;
  theme: "light" | "dark" | "auto";
  language: "en" | "vi" | "es" | "fr" | "de";
  notifications: NotificationSettings;
  privacy: PrivacySettings;
  accessibility: AccessibilitySettings;
  dataSync: DataSyncSettings;
  lastUpdated: Date;
}

export interface DataSyncSettings {
  autoSync: boolean;
  syncFrequency: "hourly" | "daily" | "weekly";
  lastSync: Date;
  offlineMode: boolean;
  dataRetention: number; // days
}

// Context Types
export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

export interface TimerContextType {
  state: TimerState;
  stats: TimerStats | null;
  loading: boolean;
  error: string | null;
  startTimer: (
    duration: number,
    focus: string,
    scripture?: string
  ) => Promise<void>;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => Promise<void>;
  resetTimer: () => void;
  updateFocus: (focus: string) => void;
  updateScripture: (scripture: string) => void;
  addTag: (tag: string) => void;
  removeTag: (tag: string) => void;
  getStats: () => Promise<void>;
}

export interface GardenContextType {
  items: GardenItem[];
  progression: ChurchProgression | null;
  inventory: InventoryItem[];
  loading: boolean;
  error: string | null;
  plantItem: (
    item: Omit<GardenItem, "id" | "userId" | "plantedAt">
  ) => Promise<void>;
  waterItem: (itemId: string) => Promise<void>;
  harvestItem: (itemId: string) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  addInventoryItem: (
    item: Omit<InventoryItem, "id" | "userId" | "obtainedAt">
  ) => Promise<void>;
  useInventoryItem: (itemId: string, quantity: number) => Promise<void>;
  getProgression: () => Promise<void>;
  unlockAchievement: (achievementId: string) => Promise<void>;
}

export interface TokensContextType {
  balance: TokenBalance | null;
  transactions: TokenTransaction[];
  loading: boolean;
  error: string | null;
  earnTokens: (
    amount: number,
    type: string,
    description: string
  ) => Promise<void>;
  spendTokens: (
    amount: number,
    type: string,
    description: string
  ) => Promise<void>;
  getBalance: () => Promise<void>;
  getTransactions: (limit?: number) => Promise<void>;
  giftTokens: (
    userId: string,
    amount: number,
    message: string
  ) => Promise<void>;
}

export interface SettingsContextType {
  settings: AppSettings | null;
  loading: boolean;
  error: string | null;
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  resetSettings: () => Promise<void>;
  exportData: () => Promise<string>;
  importData: (data: string) => Promise<void>;
  clearData: () => Promise<void>;
}

export interface DataContextType {
  bibleData: {
    verses: BibleVerse[];
    devotionals: Devotional[];
    studies: BibleStudy[];
  };
  analytics: UserAnalytics | null;
  offlineData: any;
  loading: boolean;
  error: string | null;
  syncData: () => Promise<void>;
  getVerse: (
    book: string,
    chapter: number,
    verse: number
  ) => Promise<BibleVerse>;
  searchBible: (query: string) => Promise<BibleVerse[]>;
  getDevotional: (id: string) => Promise<Devotional>;
  getStudy: (id: string) => Promise<BibleStudy>;
  updateAnalytics: (updates: Partial<UserAnalytics>) => Promise<void>;
  saveOffline: (key: string, data: any) => Promise<void>;
  getOffline: (key: string) => Promise<any>;
}

// Navigation Types
export interface NavigationProps {
  navigation: any;
  route: any;
}

// Action Types for Reducers
export type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_USER"; payload: User | null }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "UPDATE_USER"; payload: Partial<User> }
  | { type: "CLEAR_ERROR" };

export type TimerAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_STATE"; payload: Partial<TimerState> }
  | { type: "SET_STATS"; payload: TimerStats | null }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "START_TIMER"; payload: TimerSession }
  | { type: "PAUSE_TIMER" }
  | { type: "RESUME_TIMER" }
  | { type: "STOP_TIMER" }
  | { type: "RESET_TIMER" }
  | { type: "UPDATE_FOCUS"; payload: string }
  | { type: "UPDATE_SCRIPTURE"; payload: string }
  | { type: "ADD_TAG"; payload: string }
  | { type: "REMOVE_TAG"; payload: string }
  | { type: "CLEAR_ERROR" };

export type GardenAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ITEMS"; payload: GardenItem[] }
  | { type: "ADD_ITEM"; payload: GardenItem }
  | {
      type: "UPDATE_ITEM";
      payload: { id: string; updates: Partial<GardenItem> };
    }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "SET_PROGRESSION"; payload: ChurchProgression | null }
  | { type: "SET_INVENTORY"; payload: InventoryItem[] }
  | { type: "ADD_INVENTORY_ITEM"; payload: InventoryItem }
  | {
      type: "UPDATE_INVENTORY_ITEM";
      payload: { id: string; updates: Partial<InventoryItem> };
    }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_ERROR" };

export type TokensAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_BALANCE"; payload: TokenBalance | null }
  | { type: "SET_TRANSACTIONS"; payload: TokenTransaction[] }
  | { type: "ADD_TRANSACTION"; payload: TokenTransaction }
  | { type: "UPDATE_BALANCE"; payload: Partial<TokenBalance> }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_ERROR" };

export type SettingsAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_SETTINGS"; payload: AppSettings | null }
  | { type: "UPDATE_SETTINGS"; payload: Partial<AppSettings> }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_ERROR" };

export type DataAction =
  | { type: "SET_LOADING"; payload: boolean }
  | {
      type: "SET_BIBLE_DATA";
      payload: {
        verses: BibleVerse[];
        devotionals: Devotional[];
        studies: BibleStudy[];
      };
    }
  | { type: "SET_ANALYTICS"; payload: UserAnalytics | null }
  | { type: "UPDATE_ANALYTICS"; payload: Partial<UserAnalytics> }
  | { type: "SET_OFFLINE_DATA"; payload: { key: string; data: any } }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_ERROR" };

// Utility Types
export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
