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
  GardenContextType,
  GardenItem,
  ChurchProgression,
  InventoryItem,
  GardenAction,
} from "../types";

// Initial state
const initialState = {
  items: [] as GardenItem[],
  progression: null as ChurchProgression | null,
  inventory: [] as InventoryItem[],
  loading: false,
  error: null as string | null,
};

// Reducer function
const gardenReducer = (
  state: typeof initialState,
  action: GardenAction
): typeof initialState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ITEMS":
      return { ...state, items: action.payload };
    case "ADD_ITEM":
      return { ...state, items: [...state.items, action.payload] };
    case "UPDATE_ITEM":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates }
            : item
        ),
      };
    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };
    case "SET_PROGRESSION":
      return { ...state, progression: action.payload };
    case "SET_INVENTORY":
      return { ...state, inventory: action.payload };
    case "ADD_INVENTORY_ITEM":
      return { ...state, inventory: [...state.inventory, action.payload] };
    case "UPDATE_INVENTORY_ITEM":
      return {
        ...state,
        inventory: state.inventory.map((item) =>
          item.id === action.payload.id
            ? { ...item, ...action.payload.updates }
            : item
        ),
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
const GardenContext = createContext<GardenContextType | undefined>(undefined);

// Custom hook
export const useGarden = () => {
  const context = useContext(GardenContext);
  if (context === undefined) {
    throw new Error("useGarden must be used within a GardenProvider");
  }
  return context;
};

// Provider component
interface GardenProviderProps {
  children: React.ReactNode;
}

export const GardenProvider: React.FC<GardenProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(gardenReducer, initialState);

  // Memoized context value to prevent unnecessary re-renders
  const contextValue = useMemo<GardenContextType>(
    () => ({
      items: state.items,
      progression: state.progression,
      inventory: state.inventory,
      loading: state.loading,
      error: state.error,
      plantItem: async (
        itemData: Omit<GardenItem, "id" | "userId" | "plantedAt">
      ) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });
          dispatch({ type: "CLEAR_ERROR" });

          // TODO: Implement GardenService.plantItem
          const newItem: GardenItem = {
            ...itemData,
            id: `garden_${Date.now()}_${Math.random()
              .toString(36)
              .substr(2, 9)}`,
            userId: user.id,
            plantedAt: new Date(),
          };

          // Optimistic update
          dispatch({ type: "ADD_ITEM", payload: newItem });

          // TODO: Save to Firestore
          // await GardenService.plantItem(newItem);

          // Update progression
          await contextValue.getProgression();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to plant item";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      waterItem: async (itemId: string) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // Optimistic update
          dispatch({
            type: "UPDATE_ITEM",
            payload: {
              id: itemId,
              updates: {
                waterLevel: 100,
                lastWatered: new Date(),
                health: Math.min(
                  100,
                  state.items.find((item) => item.id === itemId)?.health ||
                    0 + 10
                ),
              },
            },
          });

          // TODO: Save to Firestore
          // await GardenService.waterItem(itemId);

          // Update progression
          await contextValue.getProgression();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to water item";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      harvestItem: async (itemId: string) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          const item = state.items.find((i) => i.id === itemId);
          if (!item) throw new Error("Item not found");

          // Optimistic update
          dispatch({
            type: "UPDATE_ITEM",
            payload: {
              id: itemId,
              updates: {
                harvestedAt: new Date(),
                isWithered: true,
              },
            },
          });

          // Add to inventory
          const harvestedItem: InventoryItem = {
            id: `inventory_${Date.now()}_${Math.random()
              .toString(36)
              .substr(2, 9)}`,
            userId: user.id,
            type: "special",
            name: `Harvested ${item.name}`,
            description: `Freshly harvested ${item.name}`,
            quantity: 1,
            maxQuantity: 99,
            rarity: item.rarity,
            effects: item.effects.map(effect => ({
              type: "blessing" as const,
              value: effect.value,
              duration: effect.duration,
              description: effect.description
            })),
            obtainedAt: new Date(),
          };

          dispatch({ type: "ADD_INVENTORY_ITEM", payload: harvestedItem });

          // TODO: Save to Firestore
          // await GardenService.harvestItem(itemId);

          // Update progression
          await contextValue.getProgression();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to harvest item";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      removeItem: async (itemId: string) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // Optimistic update
          dispatch({ type: "REMOVE_ITEM", payload: itemId });

          // TODO: Save to Firestore
          // await GardenService.removeItem(itemId);

          // Update progression
          await contextValue.getProgression();
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to remove item";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      addInventoryItem: async (
        itemData: Omit<InventoryItem, "id" | "userId" | "obtainedAt">
      ) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          const newItem: InventoryItem = {
            ...itemData,
            id: `inventory_${Date.now()}_${Math.random()
              .toString(36)
              .substr(2, 9)}`,
            userId: user.id,
            obtainedAt: new Date(),
          };

          // Optimistic update
          dispatch({ type: "ADD_INVENTORY_ITEM", payload: newItem });

          // TODO: Save to Firestore
          // await GardenService.addInventoryItem(newItem);
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to add inventory item";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      useInventoryItem: async (itemId: string, quantity: number) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          const item = state.inventory.find((i) => i.id === itemId);
          if (!item) throw new Error("Item not found");
          if (item.quantity < quantity)
            throw new Error("Insufficient quantity");

          // Optimistic update
          dispatch({
            type: "UPDATE_INVENTORY_ITEM",
            payload: {
              id: itemId,
              updates: {
                quantity: item.quantity - quantity,
              },
            },
          });

          // TODO: Save to Firestore
          // await GardenService.useInventoryItem(itemId, quantity);

          // Apply effects if any
          if (item.effects.length > 0) {
            // TODO: Apply item effects to garden or user
            console.log("Applying item effects:", item.effects);
          }
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to use inventory item";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
      getProgression: async () => {
        if (!user) return;

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // TODO: Implement GardenService.getProgression
          // const progression = await GardenService.getProgression(user.id);

          // Mock progression for now
          const mockProgression: ChurchProgression = {
            userId: user.id,
            level: 1,
            experience: 0,
            experienceToNext: 100,
            title: "Faithful Beginner",
            achievements: [],
            blessings: [],
            lastPrayer: new Date(),
            prayerStreak: 0,
            longestPrayerStreak: 0,
          };

          dispatch({ type: "SET_PROGRESSION", payload: mockProgression });
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to get progression";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
        }
      },
      unlockAchievement: async (achievementId: string) => {
        if (!user) throw new Error("User not authenticated");

        try {
          dispatch({ type: "SET_LOADING", payload: true });

          // TODO: Implement achievement unlocking
          // await GardenService.unlockAchievement(achievementId);

          // Refresh progression
          await contextValue.getProgression();
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to unlock achievement";
          dispatch({ type: "SET_ERROR", payload: errorMessage });
          throw error;
        }
      },
    }),
    [
      state.items,
      state.inventory,
      state.progression,
      state.loading,
      state.error,
      user,
    ]
  );

  // Load garden data on mount
  useEffect(() => {
    if (user) {
      // TODO: Load garden items, inventory, and progression
      contextValue.getProgression();
    }
  }, [user]);

  // Auto-water items periodically
  useEffect(() => {
    if (!user || state.items.length === 0) return;

    const waterInterval = setInterval(() => {
      state.items.forEach((item) => {
        if (!item.isWithered && item.waterLevel > 0) {
          // Decrease water level over time
          const newWaterLevel = Math.max(0, item.waterLevel - 5);
          const newHealth =
            newWaterLevel === 0 ? Math.max(0, item.health - 10) : item.health;

          dispatch({
            type: "UPDATE_ITEM",
            payload: {
              id: item.id,
              updates: {
                waterLevel: newWaterLevel,
                health: newHealth,
                isWithered: newHealth === 0,
              },
            },
          });
        }
      });
    }, 60000); // Every minute

    return () => clearInterval(waterInterval);
  }, [user, state.items]);

  return (
    <GardenContext.Provider value={contextValue}>
      {children}
    </GardenContext.Provider>
  );
};
