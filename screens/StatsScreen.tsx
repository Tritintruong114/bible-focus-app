import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { TimerService } from "../services/timerService";
import { theme } from "../types/theme";
import { TimerStats, TimerSession } from "../types";

const StatsScreen: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<TimerStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<TimerSession[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [userStats, sessions] = await Promise.all([
        TimerService.getUserStats(user!.id),
        TimerService.getUserSessions(user!.id, 10),
      ]);
      setStats(userStats);
      setRecentSessions(sessions);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 7) return "🔥";
    if (streak >= 3) return "⚡";
    if (streak >= 1) return "✨";
    return "🌱";
  };

  const getProgressLevel = (totalMinutes: number) => {
    if (totalMinutes >= 1000)
      return { level: "Master", emoji: "👑", color: theme.colors.gold };
    if (totalMinutes >= 500)
      return { level: "Advanced", emoji: "🌟", color: theme.colors.accent };
    if (totalMinutes >= 100)
      return {
        level: "Intermediate",
        emoji: "⭐",
        color: theme.colors.success,
      };
    if (totalMinutes >= 50)
      return { level: "Beginner", emoji: "🌱", color: theme.colors.primary };
    return { level: "New", emoji: "🌱", color: theme.colors.textSecondary };
  };

  if (!stats) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={[theme.colors.background, theme.colors.cream]}
          style={styles.gradient}
        >
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading your progress...</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  const progressLevel = getProgressLevel(stats.totalMinutes);

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.cream]}
        style={styles.gradient}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Progress Level */}
          <View style={styles.progressLevelCard}>
            <Text style={styles.progressLevelEmoji}>{progressLevel.emoji}</Text>
            <Text style={styles.progressLevelTitle}>{progressLevel.level}</Text>
            <Text style={styles.progressLevelSubtitle}>
              {formatTime(stats.totalMinutes)} of focused time
            </Text>
          </View>

          {/* Main Stats */}
          <View style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons
                  name="calendar"
                  size={24}
                  color={theme.colors.accent}
                />
                <Text style={styles.statNumber}>{stats.currentStreak}</Text>
                <Text style={styles.statLabel}>Current Streak</Text>
                <Text style={styles.statEmoji}>
                  {getStreakEmoji(stats.currentStreak)}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="trophy" size={24} color={theme.colors.gold} />
                <Text style={styles.statNumber}>{stats.longestStreak}</Text>
                <Text style={styles.statLabel}>Longest Streak</Text>
                <Text style={styles.statEmoji}>🏆</Text>
              </View>
            </View>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons name="time" size={24} color={theme.colors.success} />
                <Text style={styles.statNumber}>
                  {formatTime(stats.totalMinutes)}
                </Text>
                <Text style={styles.statLabel}>Total Time</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons
                  name="stats-chart"
                  size={24}
                  color={theme.colors.primary}
                />
                <Text style={styles.statNumber}>{stats.totalSessions}</Text>
                <Text style={styles.statLabel}>Total Sessions</Text>
              </View>
            </View>
            <View style={styles.statCard}>
              <Ionicons
                name="analytics"
                size={24}
                color={theme.colors.secondary}
              />
              <Text style={styles.statNumber}>
                {stats.averageSessionLength}m
              </Text>
              <Text style={styles.statLabel}>Average Session Length</Text>
            </View>
          </View>

          {/* Recent Sessions */}
          {recentSessions.length > 0 && (
            <View style={styles.sessionsContainer}>
              <Text style={styles.sectionTitle}>Recent Sessions</Text>
              {recentSessions.map((session) => (
                <View key={session.id} style={styles.sessionCard}>
                  <View style={styles.sessionHeader}>
                    <View style={styles.sessionInfo}>
                      <Text style={styles.sessionDuration}>
                        {session.duration} minutes
                      </Text>
                      <Text style={styles.sessionDate}>
                        {formatDate(session.completedAt || new Date())}
                      </Text>
                    </View>
                    <View style={styles.sessionStatus}>
                      {session.completedAt ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={24}
                          color={theme.colors.success}
                        />
                      ) : (
                        <Ionicons
                          name="time"
                          size={24}
                          color={theme.colors.warning}
                        />
                      )}
                    </View>
                  </View>
                  {session.scripture && (
                    <Text style={styles.sessionScripture}>
                      📖 {session.scripture}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Motivational Message */}
          <View style={styles.motivationCard}>
            <Text style={styles.motivationTitle}>Keep Going! 💪</Text>
            <Text style={styles.motivationText}>
              "I can do all things through Christ who strengthens me."
            </Text>
            <Text style={styles.motivationReference}>- Philippians 4:13</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
  },
  progressLevelCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    alignItems: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  progressLevelEmoji: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  progressLevelTitle: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: theme.typography.h2.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  progressLevelSubtitle: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
    textAlign: "center",
  },
  statsContainer: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: theme.typography.h2.fontWeight as any,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    alignItems: "center",
    marginHorizontal: theme.spacing.xs,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: theme.typography.h2.fontWeight as any,
    color: theme.colors.primary,
    marginTop: theme.spacing.sm,
  },
  statLabel: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginTop: theme.spacing.xs,
  },
  statEmoji: {
    fontSize: 20,
    marginTop: theme.spacing.xs,
  },
  sessionsContainer: {
    marginBottom: theme.spacing.xl,
  },
  sessionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDuration: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  sessionDate: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
  },
  sessionStatus: {
    alignItems: "center",
  },
  sessionScripture: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.secondary,
    marginTop: theme.spacing.sm,
    fontStyle: "italic",
  },
  motivationCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  motivationTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  motivationText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    textAlign: "center",
    fontStyle: "italic",
    marginBottom: theme.spacing.sm,
    lineHeight: theme.typography.body.lineHeight,
  },
  motivationReference: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
    fontWeight: "600",
  },
});

export default StatsScreen;
