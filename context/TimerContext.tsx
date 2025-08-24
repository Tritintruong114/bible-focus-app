import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { TimerService } from "../services/timerService";
import {
  TimerContextType,
  TimerState,
  TimerStats,
  TimerSession,
  TimerAction,
} from "../types";

// Initial state
const initialState: TimerState = {
  isRunning: false,
  timeRemaining: 0,
  currentSession: null,
  isPaused: false,
  focus: "",
  scripture: "",
  tags: [],
  presetDurations: [5, 10, 15, 20, 25, 30, 45, 60],
  customDuration: 25,
};

const timerReducerState = {
  state: initialState,
  stats: null as TimerStats | null,
  loading: false,
  error: null as string | null,
};

// Reducer function
const timerReducer = (
  state: typeof timerReducerState,
  action: TimerAction
): typeof timerReducerState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_STATE":
      return { ...state, state: { ...state.state, ...action.payload } };
    case "SET_STATS":
      return { ...state, stats: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };
    case "START_TIMER":
      return {
        ...state,
        state: {
          ...state.state,
          isRunning: true,
          isPaused: false,
          currentSession: action.payload,
          timeRemaining: action.payload.duration * 60,
        },
      };
    case "PAUSE_TIMER":
      return {
        ...state,
        state: {
          ...state.state,
          isRunning: false,
          isPaused: true,
        },
      };
    case "RESUME_TIMER":
      return {
        ...state,
        state: {
          ...state.state,
          isRunning: true,
          isPaused: false,
        },
      };
    case "STOP_TIMER":
      const newState = {
        ...state,
        state: {
          ...state.state,
          isRunning: false,
          isPaused: false,
          currentSession: null,
          timeRemaining: 0,
        },
      };
      return newState;
    case "RESET_TIMER":
      return {
        ...state,
        state: {
          ...state.state,
          isRunning: false,
          isPaused: false,
          currentSession: null,
          timeRemaining: 0,
          focus: "",
          scripture: "",
          tags: [],
        },
      };
    case "UPDATE_FOCUS":
      return {
        ...state,
        state: {
          ...state.state,
          focus: action.payload,
        },
      };
    case "UPDATE_SCRIPTURE":
      return {
        ...state,
        state: {
          ...state.state,
          scripture: action.payload,
        },
      };
    case "ADD_TAG":
      return {
        ...state,
        state: {
          ...state.state,
          tags: [...state.state.tags, action.payload],
        },
      };
    case "REMOVE_TAG":
      return {
        ...state,
        state: {
          ...state.state,
          tags: state.state.tags.filter((tag) => tag !== action.payload),
        },
      };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
};

// Create context
const TimerContext = createContext<TimerContextType | undefined>(undefined);

// Custom hook
export const useTimer = () => {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error("useTimer must be used within a TimerProvider");
  }
  return context;
};

// Provider component
interface TimerProviderProps {
  children: React.ReactNode;
}

export const TimerProvider: React.FC<TimerProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(timerReducer, timerReducerState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const sessionRef = useRef<TimerSession | null>(null);

  // Start countdown timer
  const startCountdown = useCallback(
    (duration: number) => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      // Start from the full duration
      let timeRemaining = duration * 60;

      timerRef.current = setInterval(() => {
        timeRemaining = timeRemaining - 1;

        if (timeRemaining <= 0) {
          // Timer completed
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          // Auto-complete session
          if (sessionRef.current) {
            TimerService.completeSession(sessionRef.current.id).catch(
              console.error
            );
            // Refresh stats after completion
            if (user) {
              TimerService.getUserStats(user.id)
                .then((stats) => {
                  dispatch({ type: "SET_STATS", payload: stats });
                })
                .catch(console.error);
            }
          }

          dispatch({ type: "STOP_TIMER" });
        } else {
          // Update time remaining every second for accurate state
          dispatch({
            type: "SET_STATE",
            payload: { timeRemaining: timeRemaining },
          });
        }
      }, 1000);
    },
    [user, dispatch]
  );

  // Resume countdown from current time
  const resumeCountdown = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Continue from current time remaining
    let timeRemaining = state.state.timeRemaining;

    timerRef.current = setInterval(() => {
      timeRemaining = timeRemaining - 1;

      if (timeRemaining <= 0) {
        // Timer completed
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        // Auto-complete session
        if (sessionRef.current) {
          TimerService.completeSession(sessionRef.current.id).catch(
            console.error
          );
          // Refresh stats after completion
          if (user) {
            TimerService.getUserStats(user.id)
              .then((stats) => {
                dispatch({ type: "SET_STATS", payload: stats });
              })
              .catch(console.error);
          }
        }

        dispatch({ type: "STOP_TIMER" });
      } else {
        // Update time remaining every second for accurate state
        dispatch({
          type: "SET_STATE",
          payload: { timeRemaining: timeRemaining },
        });
      }
    }, 1000);
  }, [state.state.timeRemaining, user, dispatch]);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<TimerContextType>(
    () => ({
      state: state.state,
      stats: state.stats,
      loading: state.loading,
      error: state.error,
      startTimer: async (
        duration: number,
        focus: string,
        scripture?: string
      ) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          // Create session in Firestore
          const sessionId = await TimerService.createSession(
            user.id,
            duration,
            scripture || ""
          );

          // Create a local session object that matches our TimerSession interface
          const session: TimerSession = {
            id: sessionId,
            userId: user.id,
            duration,
            scripture: scripture || "",
            focus,
            createdAt: new Date(),
            startedAt: new Date(),
            status: "active",
            tags: state.state.tags,
            notes: "",
            interruptedAt: undefined,
            completedAt: undefined,
            pausedAt: undefined,
          };

          sessionRef.current = session;
          dispatch({ type: "START_TIMER", payload: session });

          // Start the countdown
          startCountdown(duration);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to start timer";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      pauseTimer: () => {
        if (!state.state.isRunning) {
          return;
        }

        dispatch({ type: "PAUSE_TIMER" });
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      },
      resumeTimer: () => {
        if (!state.state.isPaused) return;

        dispatch({ type: "RESUME_TIMER" });
        // Resume from current time remaining
        resumeCountdown();
      },
      stopTimer: async () => {
        // Always clear the timer and reset state, even if there's no session
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        // Clear the session reference
        sessionRef.current = null;

        // Always dispatch stop timer to reset local state
        dispatch({ type: "STOP_TIMER" });

        // Try to complete session in Firestore if available (but don't block)
        if (state.state.currentSession) {
          try {
            await TimerService.completeSession(state.state.currentSession.id);

            // Refresh stats
            if (user) {
              const stats = await TimerService.getUserStats(user.id);
              dispatch({ type: "SET_STATS", payload: stats });
            }
          } catch (error) {
            // Don't throw error - timer is already stopped locally
          }
        }
      },
      resetTimer: () => {
        dispatch({ type: "RESET_TIMER" });
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      },
      updateFocus: (focus: string) => {
        dispatch({ type: "UPDATE_FOCUS", payload: focus });
      },
      updateScripture: (scripture: string) => {
        dispatch({ type: "UPDATE_SCRIPTURE", payload: scripture });
      },
      addTag: (tag: string) => {
        if (!state.state.tags.includes(tag)) {
          dispatch({ type: "ADD_TAG", payload: tag });
        }
      },
      removeTag: (tag: string) => {
        dispatch({ type: "REMOVE_TAG", payload: tag });
      },
      getStats: async () => {
        if (!user) return;

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          const stats = await TimerService.getUserStats(user.id);
          dispatch({ type: "SET_STATS", payload: stats });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to get stats";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
        }
      },
    }),
    [
      state.state,
      state.stats,
      state.loading,
      state.error,
      user,
      startCountdown,
      resumeCountdown,
      dispatch,
    ]
  );

  // Load user stats on mount
  useEffect(() => {
    if (user) {
      TimerService.getUserStats(user.id)
        .then((stats) => {
          dispatch({ type: "SET_STATS", payload: stats });
        })
        .catch((error) => {
          console.error("Failed to load stats:", error);
        });
    }
  }, [user]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Auto-save session progress
  useEffect(() => {
    if (!state.state.currentSession || !state.state.isRunning) return;

    const saveInterval = setInterval(() => {
      // Save progress every 30 seconds
      if (state.state.currentSession) {
        // TODO: Implement progress saving
      }
    }, 30000);

    return () => clearInterval(saveInterval);
  }, [state.state.currentSession, state.state.isRunning]);

  return (
    <TimerContext.Provider value={contextValue}>
      {children}
    </TimerContext.Provider>
  );
};
