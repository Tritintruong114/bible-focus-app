import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useOnboarding } from "../context/OnboardingContext";
import { theme } from "../types/theme";
import Logo from "../components/Logo";

const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const { getVerse } = useData();
  const { startOnboarding } = useOnboarding();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentVerse, setCurrentVerse] = useState<string>("");

  useEffect(() => {
    if (user) {
      loadDailyVerse();
    }
  }, [user]);

  const loadDailyVerse = async () => {
    try {
      const verse = await getVerse("random", 1, 1);
      if (verse) {
        setCurrentVerse(
          `${verse.text} - ${verse.book} ${verse.chapter}:${verse.verse}`
        );
      }
    } catch (error) {
      setCurrentVerse(
        "But seek first his kingdom and his righteousness, and all these things will be given to you as well. - Matthew 6:33"
      );
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getCurrentWeek = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - currentDay); // Start from Sunday

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      weekDays.push({
        date: day,
        dayName: day.toLocaleDateString("en-US", { weekday: "short" }),
        dayNumber: day.getDate(),
        isToday: day.toDateString() === today.toDateString(),
        isCurrentWeek: true,
      });
    }
    return weekDays;
  };

  const weekDays = getCurrentWeek();

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.cream]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Logo size={80} />
            </View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>
              {user?.displayName || "Believer"}
            </Text>
            <Text style={styles.subtitle}>
              Welcome to your Bible Focus Journey
            </Text>
          </View>

          {/* Test Button - Remove this after testing */}
          <TouchableOpacity 
            style={styles.testButton} 
            onPress={() => startOnboarding()}
          >
            <Text style={styles.testButtonText}>🧪 Test Onboarding</Text>
          </TouchableOpacity>

          {/* Calendar Week Row */}
          <View style={styles.calendarContainer}>
            <Text style={styles.calendarTitle}>This Week</Text>
            <View style={styles.calendarRow}>
              {weekDays.map((day, index) => (
                <View
                  key={index}
                  style={[
                    styles.calendarDay,
                    day.isToday && styles.calendarDayToday,
                  ]}
                >
                  <Text
                    style={[
                      styles.calendarDayName,
                      day.isToday && styles.calendarDayNameToday,
                    ]}
                  >
                    {day.dayName}
                  </Text>
                  <Text
                    style={[
                      styles.calendarDayNumber,
                      day.isToday && styles.calendarDayNumberToday,
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Daily Verse */}
          <View style={styles.verseCard}>
            <Text style={styles.verseTitle}>Daily Verse</Text>
            <Text style={styles.verseText}>
              {currentVerse || "Loading verse..."}
            </Text>
            <TouchableOpacity
              style={styles.refreshButton}
              onPress={loadDailyVerse}
            >
              <Ionicons name="refresh" size={20} color={theme.colors.primary} />
              <Text style={styles.refreshButtonText}>New Verse</Text>
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionGrid}>
              <TouchableOpacity style={styles.actionCard}>
                <Ionicons name="timer" size={32} color={theme.colors.primary} />
                <Text style={styles.actionTitle}>Start Timer</Text>
                <Text style={styles.actionSubtitle}>Focus Session</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionCard}>
                <Ionicons name="leaf" size={32} color={theme.colors.success} />
                <Text style={styles.actionTitle}>Garden</Text>
                <Text style={styles.actionSubtitle}>Tend Plants</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionCard}>
                <Ionicons
                  name="stats-chart"
                  size={32}
                  color={theme.colors.accent}
                />
                <Text style={styles.actionTitle}>Stats</Text>
                <Text style={styles.actionSubtitle}>View Progress</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionCard}>
                <Ionicons
                  name="settings"
                  size={32}
                  color={theme.colors.secondary}
                />
                <Text style={styles.actionTitle}>Settings</Text>
                <Text style={styles.actionSubtitle}>Preferences</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
  },
  header: {
    alignItems: "center",
    marginBottom: theme.spacing.xl,
  },
  logoContainer: {
    marginBottom: theme.spacing.md,
    alignItems: "center",
  },
  greeting: {
    fontSize: theme.typography.h3.fontSize,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  userName: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: theme.typography.h1.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
    textAlign: "center",
  },
  calendarContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  calendarTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  calendarRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing.xs,
  },
  calendarDay: {
    alignItems: "center",
    flex: 1,
    minWidth: 40,
    paddingVertical: theme.spacing.sm,
  },
  calendarDayToday: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
  },
  calendarDayName: {
    fontSize: theme.typography.caption.fontSize * 0.9,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
    textAlign: "center",
    fontWeight: "500",
  },
  calendarDayNameToday: {
    color: theme.colors.surface,
    fontWeight: "bold",
  },
  calendarDayNumber: {
    fontSize: theme.typography.body.fontSize,
    fontWeight: "600",
    color: theme.colors.text,
    textAlign: "center",
  },
  calendarDayNumberToday: {
    color: theme.colors.surface,
    fontWeight: "bold",
  },
  verseCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  verseTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  verseText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    lineHeight: theme.typography.body.lineHeight,
    textAlign: "center",
    fontStyle: "italic",
    marginBottom: theme.spacing.md,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing.sm,
  },
  refreshButtonText: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.primary,
    marginLeft: theme.spacing.xs,
    fontWeight: "600",
  },
  quickActions: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: theme.typography.h2.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.lg,
    textAlign: "center",
  },
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    width: "48%",
    alignItems: "center",
    marginBottom: theme.spacing.md,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    textAlign: "center",
  },
  actionSubtitle: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
    textAlign: "center",
  },
  testButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    alignItems: "center",
    marginBottom: theme.spacing.xl,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  testButtonText: {
    color: theme.colors.surface,
    fontSize: theme.typography.h3.fontSize,
    fontWeight: "bold",
  },
});

export default HomeScreen;
