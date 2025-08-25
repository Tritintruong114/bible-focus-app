import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
  useMemo,
} from "react";
import { onAuthStateChanged, Auth } from "firebase/auth";
import { auth } from "../services/firebase";
import { AuthService } from "../services/authService";
import { User, AuthContextType, AuthAction } from "../types";

// Initial state
const initialState = {
  user: null as User | null,
  loading: true,
  error: null as string | null,
};

// Reducer function
const authReducer = (
  state: typeof initialState,
  action: AuthAction
): typeof initialState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_USER":
      return { ...state, user: action.payload, loading: false, error: null };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "UPDATE_USER":
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Provider component
interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<AuthContextType>(
    () => ({
      user: state.user,
      loading: state.loading,
      error: state.error,
      signIn: async (email: string, password: string) => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          const userData = await AuthService.signIn(email, password);
          dispatch({ type: "SET_USER", payload: userData });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Sign in failed";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      signUp: async (email: string, password: string, displayName: string) => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          const userData = await AuthService.signUp(
            email,
            password,
            displayName
          );
          dispatch({ type: "SET_USER", payload: userData });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Sign up failed";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      signOut: async () => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });
          await AuthService.signOut();
          dispatch({ type: "SET_USER", payload: null });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Sign out failed";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      resetPassword: async (email: string) => {
        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          await AuthService.resetPassword(email);
          dispatch({ type: "SET_LOADING", payload: false });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Password reset failed";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      updateProfile: async (updates: Partial<User>) => {
        try {
          if (!state.user) throw new Error("No user logged in");

          // Optimistic update
          dispatch({ type: "UPDATE_USER", payload: updates });

          // TODO: Implement profile update in AuthService
          // await AuthService.updateProfile(updates);

          // If successful, the optimistic update is already applied
          // If failed, we could revert the optimistic update here
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Profile update failed";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      refreshUser: async () => {
        try {
          if (!state.user) return;

          dispatch({ type: "SET_LOADING", payload: true });
          const userData = await AuthService.getCurrentUser();
          if (userData) {
            dispatch({ type: "SET_USER", payload: userData });
          }
        } catch (error) {
          console.error("Error refreshing user:", error);
          // Don't throw error for refresh failures
        }
      },
    }),
    [state.user]
  );

  // Listen for auth state changes
  useEffect(() => {
    // Aggressive loading timeout to prevent any infinite loading
    const loadingTimeout = setTimeout(() => {
      console.log("Auth loading timeout reached, forcing stop");
      dispatch({ type: "SET_LOADING", payload: false });
    }, 1000); // 1 second timeout - very aggressive

    // Check current auth state immediately on mount
    const checkInitialAuthState = async () => {
      try {
        const currentUser = auth.currentUser;

        if (currentUser) {
          const userData = await AuthService.getCurrentUser();
          if (userData) {
            dispatch({ type: "SET_USER", payload: userData });
          } else {
            // Create minimal user object from Firebase user
            dispatch({
              type: "SET_USER",
              payload: {
                id: currentUser.uid,
                email: currentUser.email || "",
                displayName: currentUser.displayName || "",
                createdAt: new Date(),
                lastLoginAt: new Date(),
                subscriptionStatus: "free",
                timezone: "UTC",
                language: "en",
                preferences: {
                  theme: "auto",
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
                },
              },
            });
          }
          // CRITICAL: Stop loading after user setup
          dispatch({ type: "SET_LOADING", payload: false });
        } else {
          dispatch({ type: "SET_USER", payload: null });
        }
      } catch (error) {
        console.error("Error checking initial auth state:", error);
        dispatch({ type: "SET_USER", payload: null });
        // CRITICAL: Always stop loading even on error
        dispatch({ type: "SET_LOADING", payload: false });
      }
    };

    // Check immediately
    checkInitialAuthState();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Clear the timeout since we got a response
      clearTimeout(loadingTimeout);

      try {
        if (firebaseUser) {
          // Try to get user data, but don't let it block the UI
          try {
            const userData = await AuthService.getCurrentUser();
            if (userData) {
              dispatch({ type: "SET_USER", payload: userData });
            } else {
              // If no user data, still set the Firebase user info
              dispatch({
                type: "SET_USER",
                payload: {
                  id: firebaseUser.uid,
                  email: firebaseUser.email || "",
                  displayName: firebaseUser.displayName || "",
                  createdAt: new Date(),
                  lastLoginAt: new Date(),
                  subscriptionStatus: "free",
                  timezone: "UTC",
                  language: "en",
                  preferences: {
                    theme: "auto",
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
                  },
                },
              });
            }
          } catch (userError) {
            console.error("Error getting user data:", userError);
            // Still stop loading even if user data fetch fails
            dispatch({ type: "SET_LOADING", payload: false });
          }
        } else {
          dispatch({ type: "SET_USER", payload: null });
        }

        // Always stop loading after processing
        dispatch({ type: "SET_LOADING", payload: false });
      } catch (error) {
        console.error("Error in auth state change:", error);
        dispatch({ type: "SET_LOADING", payload: false });
      }
    });

    return () => {
      clearTimeout(loadingTimeout);
      unsubscribe();
    };
  }, []); // Remove dependency to prevent multiple subscriptions

  // Auto-refresh user data periodically
  useEffect(() => {
    if (!state.user) return;

    const interval = setInterval(() => {
      contextValue.refreshUser();
    }, 5 * 60 * 1000); // Refresh every 5 minutes

    return () => clearInterval(interval);
  }, [state.user, contextValue]);

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
