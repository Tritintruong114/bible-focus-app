import React from "react";
import { View, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../types/theme";
import Logo from "./Logo";

interface OnboardingIllustrationProps {
  step: number;
  size?: number;
}

const OnboardingIllustration: React.FC<OnboardingIllustrationProps> = ({
  step,
  size = 120,
}) => {
  const renderIllustration = () => {
    switch (step) {
      case 0:
        // Step 1: Social media distraction
        return (
          <View style={styles.illustrationContainer}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="phone-portrait"
                size={size * 0.4}
                color={theme.colors.error}
              />
            </View>
            <View style={styles.arrowContainer}>
              <Ionicons
                name="arrow-down"
                size={size * 0.3}
                color={theme.colors.textSecondary}
              />
            </View>
            <View style={styles.distractionContainer}>
              <Ionicons
                name="chatbubbles"
                size={size * 0.3}
                color={theme.colors.warning}
              />
              <Ionicons
                name="heart"
                size={size * 0.25}
                color={theme.colors.error}
              />
              <Ionicons
                name="notifications"
                size={size * 0.25}
                color={theme.colors.accent}
              />
            </View>
          </View>
        );

      case 1:
        // Step 2: Bible Focus solution
        return (
          <View style={styles.illustrationContainer}>
            <View style={styles.logoContainer}>
              <Logo size={size * 0.8} />
            </View>
            <View style={styles.connectionContainer}>
              <View style={styles.connectionLine} />
              <Ionicons
                name="arrow-up"
                size={size * 0.25}
                color={theme.colors.success}
              />
            </View>
            <View style={styles.spiritualContainer}>
              <Ionicons
                name="heart"
                size={size * 0.3}
                color={theme.colors.primary}
              />
              <Ionicons
                name="book"
                size={size * 0.3}
                color={theme.colors.primary}
              />
            </View>
          </View>
        );

      case 2:
        // Step 3: Timer and building features
        return (
          <View style={styles.illustrationContainer}>
            <View style={styles.timerContainer}>
              <View style={styles.timerCircle}>
                <Ionicons
                  name="timer"
                  size={size * 0.4}
                  color={theme.colors.primary}
                />
              </View>
            </View>
            <View style={styles.buildingContainer}>
              <View style={styles.churchContainer}>
                <Ionicons
                  name="business"
                  size={size * 0.35}
                  color={theme.colors.success}
                />
                <View style={styles.churchLabel}>
                  <Ionicons
                    name="leaf"
                    size={size * 0.2}
                    color={theme.colors.success}
                  />
                </View>
              </View>
              <View style={styles.gardenContainer}>
                <Ionicons
                  name="leaf"
                  size={size * 0.3}
                  color={theme.colors.success}
                />
                <View style={styles.gardenLabel}>
                  <Ionicons
                    name="flower"
                    size={size * 0.15}
                    color={theme.colors.accent}
                  />
                </View>
              </View>
            </View>
          </View>
        );

      case 3:
        // Step 4: Sustainable habits
        return (
          <View style={styles.illustrationContainer}>
            <View style={styles.habitsContainer}>
              <View style={styles.habitItem}>
                <View style={styles.habitIcon}>
                  <Ionicons
                    name="sunny"
                    size={size * 0.25}
                    color={theme.colors.warning}
                  />
                </View>
                <Text style={styles.habitLabel}>Daily</Text>
              </View>
              <View style={styles.habitItem}>
                <View style={styles.habitIcon}>
                  <Ionicons
                    name="calendar"
                    size={size * 0.25}
                    color={theme.colors.primary}
                  />
                </View>
                <Text style={styles.habitLabel}>Weekly</Text>
              </View>
              <View style={styles.habitItem}>
                <View style={styles.habitIcon}>
                  <Ionicons
                    name="trending-up"
                    size={size * 0.25}
                    color={theme.colors.success}
                  />
                </View>
                <Text style={styles.habitLabel}>Growth</Text>
              </View>
            </View>
            <View style={styles.centerLogo}>
              <Logo size={size * 0.6} />
            </View>
          </View>
        );

      default:
        return <Logo size={size} />;
    }
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {renderIllustration()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  illustrationContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  arrowContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  distractionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 20,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  connectionContainer: {
    alignItems: "center",
    marginBottom: 8,
  },
  connectionLine: {
    width: 2,
    height: 20,
    backgroundColor: theme.colors.success,
    marginBottom: 4,
  },
  spiritualContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 20,
  },
  timerContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  timerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buildingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
  },
  churchContainer: {
    alignItems: "center",
  },
  churchLabel: {
    marginTop: 4,
  },
  gardenContainer: {
    alignItems: "center",
  },
  gardenLabel: {
    marginTop: 4,
  },
  habitsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 16,
  },
  habitItem: {
    alignItems: "center",
  },
  habitIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  habitLabel: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    fontWeight: "500",
  },
  centerLogo: {
    alignItems: "center",
  },
});

export default OnboardingIllustration;
