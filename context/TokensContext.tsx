import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useMemo,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import {
  TokensContextType,
  TokenBalance,
  TokenTransaction,
  TokensAction,
} from "../types";

// Initial state
const initialState = {
  balance: null as TokenBalance | null,
  transactions: [] as TokenTransaction[],
  loading: false,
  error: null as string | null,
};

// Reducer function
const tokensReducer = (
  state: typeof initialState,
  action: TokensAction
): typeof initialState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_BALANCE":
      return { ...state, balance: action.payload };
    case "SET_TRANSACTIONS":
      return { ...state, transactions: action.payload };
    case "ADD_TRANSACTION":
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };
    case "UPDATE_BALANCE":
      return {
        ...state,
        balance: state.balance ? { ...state.balance, ...action.payload } : null,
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
const TokensContext = createContext<TokensContextType | undefined>(undefined);

// Custom hook
export const useTokens = () => {
  const context = useContext(TokensContext);
  if (context === undefined) {
    throw new Error("useTokens must be used within a TokensProvider");
  }
  return context;
};

// Provider component
interface TokensProviderProps {
  children: React.ReactNode;
}

export const TokensProvider: React.FC<TokensProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(tokensReducer, initialState);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<TokensContextType>(
    () => ({
      balance: state.balance,
      transactions: state.transactions,
      loading: state.loading,
      error: state.error,
      earnTokens: async (amount: number, type: string, description: string) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          // Create transaction
          const transaction: TokenTransaction = {
            id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: user.id,
            type: "earn",
            amount,
            balance: (state.balance?.currentBalance || 0) + amount,
            description,
            timestamp: new Date(),
            category: type,
          };

          // Optimistic update
          dispatch({ type: "ADD_TRANSACTION", payload: transaction });
          dispatch({
            type: "UPDATE_BALANCE",
            payload: {
              currentBalance: (state.balance?.currentBalance || 0) + amount,
              totalEarned: (state.balance?.totalEarned || 0) + amount,
              lifetimeBalance: (state.balance?.lifetimeBalance || 0) + amount,
              lastUpdated: new Date(),
            },
          });

          // TODO: Save to Firestore
          // await TokensService.earnTokens(amount, type, description);

          // Update daily/weekly/monthly earnings
          updateEarningsStats(amount);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to earn tokens";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      spendTokens: async (
        amount: number,
        type: string,
        description: string
      ) => {
        if (!user) throw new Error("User not authenticated");
        if ((state.balance?.currentBalance || 0) < amount) {
          throw new Error("Insufficient tokens");
        }

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          // Create transaction
          const transaction: TokenTransaction = {
            id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: user.id,
            type: "spend",
            amount: -amount,
            balance: (state.balance?.currentBalance || 0) - amount,
            description,
            timestamp: new Date(),
            category: type,
          };

          // Optimistic update
          dispatch({ type: "ADD_TRANSACTION", payload: transaction });
          dispatch({
            type: "UPDATE_BALANCE",
            payload: {
              currentBalance: (state.balance?.currentBalance || 0) - amount,
              totalSpent: (state.balance?.totalSpent || 0) + amount,
              lastUpdated: new Date(),
            },
          });

          // TODO: Save to Firestore
          // await TokensService.spendTokens(amount, type, description);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to spend tokens";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      getBalance: async () => {
        if (!user) return;

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // TODO: Implement TokensService.getBalance
          // const balance = await TokensService.getBalance(user.id);

          // Mock balance for now
          const mockBalance: TokenBalance = {
            userId: user.id,
            totalEarned: 1000,
            totalSpent: 200,
            currentBalance: 800,
            lifetimeBalance: 1000,
            lastUpdated: new Date(),
            dailyEarnings: 50,
            weeklyEarnings: 300,
            monthlyEarnings: 1200,
          };

          dispatch({ type: "SET_BALANCE", payload: mockBalance });
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to get balance";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
        }
      },
      getTransactions: async (limit: number = 50) => {
        if (!user) return;

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // TODO: Implement TokensService.getTransactions
          // const transactions = await TokensService.getTransactions(user.id, limit);

          // Mock transactions for now
          const mockTransactions: TokenTransaction[] = [
            {
              id: "tx_1",
              userId: user.id,
              type: "earn",
              amount: 50,
              balance: 800,
              description: "Completed focus session",
              timestamp: new Date(Date.now() - 3600000), // 1 hour ago
              category: "focus",
            },
            {
              id: "tx_2",
              userId: user.id,
              type: "earn",
              amount: 25,
              balance: 750,
              description: "Daily prayer",
              timestamp: new Date(Date.now() - 7200000), // 2 hours ago
              category: "prayer",
            },
            {
              id: "tx_3",
              userId: user.id,
              type: "spend",
              amount: -100,
              balance: 725,
              description: "Purchased garden seed",
              timestamp: new Date(Date.now() - 86400000), // 1 day ago
              category: "purchase",
            },
          ];

          dispatch({ type: "SET_TRANSACTIONS", payload: mockTransactions });
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to get transactions";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
        }
      },
      giftTokens: async (
        recipientUserId: string,
        amount: number,
        message: string
      ) => {
        if (!user) throw new Error("User not authenticated");
        if ((state.balance?.currentBalance || 0) < amount) {
          throw new Error("Insufficient tokens");
        }

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          // Create gift transaction
          const transaction: TokenTransaction = {
            id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: user.id,
            type: "gift",
            amount: -amount,
            balance: (state.balance?.currentBalance || 0) - amount,
            description: `Gift to ${recipientUserId}: ${message}`,
            timestamp: new Date(),
            category: "gift",
            metadata: { recipientUserId, message },
          };

          // Optimistic update
          dispatch({ type: "ADD_TRANSACTION", payload: transaction });
          dispatch({
            type: "UPDATE_BALANCE",
            payload: {
              currentBalance: (state.balance?.currentBalance || 0) - amount,
              totalSpent: (state.balance?.totalSpent || 0) + amount,
              lastUpdated: new Date(),
            },
          });

          // TODO: Save to Firestore and notify recipient
          // await TokensService.giftTokens(recipientUserId, amount, message);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to gift tokens";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
    }),
    [state.balance, state.transactions, state.loading, state.error, user]
  );

  // Update earnings statistics
  const updateEarningsStats = useCallback(
    (amount: number) => {
      if (!state.balance) return;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekStart = new Date(
        today.getTime() - today.getDay() * 24 * 60 * 60 * 1000
      );
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      // Update daily earnings if it's the same day
      if (state.balance.lastUpdated >= today) {
        dispatch({
          type: "UPDATE_BALANCE",
          payload: {
            dailyEarnings: state.balance.dailyEarnings + amount,
          },
        });
      } else {
        // Reset daily earnings for new day
        dispatch({
          type: "UPDATE_BALANCE",
          payload: {
            dailyEarnings: amount,
          },
        });
      }

      // Update weekly earnings if it's the same week
      if (state.balance.lastUpdated >= weekStart) {
        dispatch({
          type: "UPDATE_BALANCE",
          payload: {
            weeklyEarnings: state.balance.weeklyEarnings + amount,
          },
        });
      } else {
        // Reset weekly earnings for new week
        dispatch({
          type: "UPDATE_BALANCE",
          payload: {
            weeklyEarnings: amount,
          },
        });
      }

      // Update monthly earnings if it's the same month
      if (state.balance.lastUpdated >= monthStart) {
        dispatch({
          type: "UPDATE_BALANCE",
          payload: {
            monthlyEarnings: state.balance.monthlyEarnings + amount,
          },
        });
      } else {
        // Reset monthly earnings for new month
        dispatch({
          type: "UPDATE_BALANCE",
          payload: {
            monthlyEarnings: amount,
          },
        });
      }
    },
    [state.balance]
  );

  // Load token data on mount
  useEffect(() => {
    if (user) {
      contextValue.getBalance();
      contextValue.getTransactions();
    }
  }, [user]);

  // Auto-refresh balance periodically
  useEffect(() => {
    if (!user) return;

    const refreshInterval = setInterval(() => {
      contextValue.getBalance();
    }, 5 * 60 * 1000); // Every 5 minutes

    return () => clearInterval(refreshInterval);
  }, [user]);

  return (
    <TokensContext.Provider value={contextValue}>
      {children}
    </TokensContext.Provider>
  );
};
