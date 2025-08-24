import { theme } from "../types/theme";

/**
 * Format time in seconds to MM:SS format
 */
export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

/**
 * Format time in minutes to human readable format
 */
export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
};

/**
 * Get greeting based on current time
 */
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

/**
 * Format date to readable string
 */
export const formatDate = (date: Date): string => {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

/**
 * Calculate time difference between two dates
 */
export const getTimeDifference = (startDate: Date, endDate: Date): number => {
  return Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60));
};

/**
 * Get progress level based on total minutes
 */
export const getProgressLevel = (totalMinutes: number) => {
  if (totalMinutes >= 1000)
    return { level: "Master", emoji: "👑", color: theme.colors.gold };
  if (totalMinutes >= 500)
    return { level: "Advanced", emoji: "🌟", color: theme.colors.accent };
  if (totalMinutes >= 100)
    return { level: "Intermediate", emoji: "⭐", color: theme.colors.success };
  if (totalMinutes >= 50)
    return { level: "Beginner", emoji: "🌱", color: theme.colors.primary };
  return { level: "New", emoji: "🌱", color: theme.colors.textSecondary };
};

/**
 * Get streak emoji based on streak count
 */
export const getStreakEmoji = (streak: number): string => {
  if (streak >= 7) return "🔥";
  if (streak >= 3) return "⚡";
  if (streak >= 1) return "✨";
  return "🌱";
};

/**
 * Validate email format
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Get password strength indicator
 */
export const getPasswordStrength = (password: string) => {
  if (password.length === 0)
    return { strength: "", color: theme.colors.textSecondary };
  if (password.length < 6)
    return { strength: "Weak", color: theme.colors.error };
  if (password.length < 10)
    return { strength: "Medium", color: theme.colors.warning };
  return { strength: "Strong", color: theme.colors.success };
};

/**
 * Capitalize first letter of each word
 */
export const capitalizeWords = (str: string): string => {
  return str.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

/**
 * Generate random ID (simple implementation)
 */
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
};

/**
 * Debounce function for performance optimization
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Check if device is online
 */
export const isOnline = (): boolean => {
  return navigator.onLine !== false;
};

/**
 * Get device platform
 */
export const getPlatform = (): "ios" | "android" | "web" => {
  if (typeof navigator !== "undefined") {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) return "ios";
    if (/Android/.test(navigator.userAgent)) return "android";
  }
  return "web";
};
