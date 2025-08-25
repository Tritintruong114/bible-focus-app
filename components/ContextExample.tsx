import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { useTimer } from "../context/TimerContext";
import { useGarden } from "../context/GardenContext";
import { useTokens } from "../context/TokensContext";
import { useSettings } from "../context/SettingsContext";
import { useData } from "../context/DataContext";
import { theme } from "../types/theme";

const ContextExample: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { state: timerState, startTimer, getStats } = useTimer();
  const { items, plantItem, waterItem, getProgression } = useGarden();
  const { balance, earnTokens, spendTokens } = useTokens();
  const { settings, updateSettings } = useSettings();
  const { analytics, updateAnalytics, getVerse } = useData();

  const [isLoading, setIsLoading] = useState(false);

  // Example: Start a focus session and earn tokens
  const handleStartFocusSession = async () => {
    try {
      setIsLoading(true);

      // Start timer
      await startTimer(25, "Bible Study", "John 3:16");

      // Earn tokens for starting session
      await earnTokens(10, "focus", "Started focus session");

      // Update analytics
      await updateAnalytics({
        focusTime: {
          ...analytics?.focusTime,
          daily: (analytics?.focusTime.daily || 0) + 25,
          weekly: (analytics?.focusTime.weekly || 0) + 25,
          monthly: (analytics?.focusTime.monthly || 0) + 25,
          total: (analytics?.focusTime.total || 0) + 25,
        },
      });

      Alert.alert("Success", "Focus session started! You earned 10 tokens.");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to start session"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Example: Plant a garden item
  const handlePlantItem = async () => {
    try {
      setIsLoading(true);

      await plantItem({
        type: "flower",
        name: "Faith Rose",
        description: "A beautiful rose that grows with prayer",
        level: 1,
        experience: 0,
        experienceToNext: 100,
        health: 100,
        maxHealth: 100,
        waterLevel: 100,
        lastWatered: new Date(),
        position: { x: Math.random() * 100, y: Math.random() * 100 },
        rarity: "common",
        effects: [
          {
            type: "prayer",
            value: 5,
            duration: 3600000, // 1 hour
            description: "Increases prayer effectiveness",
          },
        ],
        isWithered: false,
      });

      Alert.alert("Success", "Faith Rose planted in your garden!");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to plant item"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Example: Water garden items
  const handleWaterItems = async () => {
    try {
      setIsLoading(true);

      const wateringPromises = items.map((item) => waterItem(item.id));
      await Promise.all(wateringPromises);

      Alert.alert("Success", `Watered ${items.length} garden items!`);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to water items"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Example: Get Bible verse
  const handleGetVerse = async () => {
    try {
      setIsLoading(true);

      const verse = await getVerse("John", 3, 16);
      Alert.alert(
        "Bible Verse",
        `${verse.book} ${verse.chapter}:${verse.verse}\n\n${verse.text}`
      );
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to get verse"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Example: Update settings
  const handleToggleTheme = async () => {
    try {
      const newTheme = settings?.theme === "light" ? "dark" : "light";
      await updateSettings({ theme: newTheme });
      Alert.alert("Success", `Theme changed to ${newTheme}`);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to update theme"
      );
    }
  };

  // Example: Update user profile
  const handleUpdateProfile = async () => {
    try {
      if (!user) return;

      await updateProfile({
        displayName: `${user.displayName} (Updated)`,
        preferences: {
          ...user.preferences,
          theme: "dark",
        },
      });

      Alert.alert("Success", "Profile updated!");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to update profile"
      );
    }
  };

  // Load data on mount
  useEffect(() => {
    if (user) {
      getStats();
      getProgression();
    }
  }, [user]);

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Please log in to see context examples</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Context Usage Examples</Text>

      {/* User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>User Information</Text>
        <Text style={styles.text}>Name: {user.displayName}</Text>
        <Text style={styles.text}>Email: {user.email}</Text>
        <Text style={styles.text}>Subscription: {user.subscriptionStatus}</Text>
        <TouchableOpacity style={styles.button} onPress={handleUpdateProfile}>
          <Text style={styles.buttonText}>Update Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Timer State */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Timer State</Text>
        <Text style={styles.text}>
          Running: {timerState.isRunning ? "Yes" : "No"}
        </Text>
        <Text style={styles.text}>
          Paused: {timerState.isPaused ? "Yes" : "No"}
        </Text>
        <Text style={styles.text}>
          Time Remaining: {Math.floor(timerState.timeRemaining / 60)}:
          {String(timerState.timeRemaining % 60).padStart(2, "0")}
        </Text>
        <Text style={styles.text}>Focus: {timerState.focus || "None"}</Text>
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleStartFocusSession}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Starting..." : "Start Focus Session"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Garden State */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Garden State</Text>
        <Text style={styles.text}>Items: {items.length}</Text>
        <Text style={styles.text}>
          Items needing water:{" "}
          {items.filter((item) => item.waterLevel < 50).length}
        </Text>
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handlePlantItem}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Planting..." : "Plant Faith Rose"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleWaterItems}
          disabled={isLoading || items.length === 0}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Watering..." : `Water ${items.length} Items`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tokens State */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Faith Tokens</Text>
        <Text style={styles.text}>Balance: {balance?.currentBalance || 0}</Text>
        <Text style={styles.text}>
          Total Earned: {balance?.totalEarned || 0}
        </Text>
        <Text style={styles.text}>Total Spent: {balance?.totalSpent || 0}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => earnTokens(5, "example", "Example token earning")}
        >
          <Text style={styles.buttonText}>Earn 5 Tokens</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.button}
          onPress={() => spendTokens(10, "example", "Example token spending")}
        >
          <Text style={styles.buttonText}>Spend 10 Tokens</Text>
        </TouchableOpacity>
      </View>

      {/* Settings State */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        <Text style={styles.text}>Theme: {settings?.theme}</Text>
        <Text style={styles.text}>Language: {settings?.language}</Text>
        <Text style={styles.text}>
          Notifications: {settings?.notifications.enabled ? "On" : "Off"}
        </Text>
        <TouchableOpacity style={styles.button} onPress={handleToggleTheme}>
          <Text style={styles.buttonText}>Toggle Theme</Text>
        </TouchableOpacity>
      </View>

      {/* Data State */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bible Data</Text>
        <Text style={styles.text}>
          Analytics: {analytics ? "Loaded" : "Not loaded"}
        </Text>
        <Text style={styles.text}>
          Focus Time Today: {analytics?.focusTime.daily || 0} minutes
        </Text>
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleGetVerse}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Loading..." : "Get John 3:16"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  title: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: theme.typography.h1.fontWeight as any,
    color: theme.colors.primary,
    textAlign: "center",
    marginBottom: theme.spacing.lg,
  },
  section: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  text: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    marginTop: theme.spacing.sm,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: theme.colors.textSecondary,
  },
  buttonText: {
    color: theme.colors.surface,
    fontSize: theme.typography.body.fontSize,
    fontWeight: "600",
  },
});

export default ContextExample;
