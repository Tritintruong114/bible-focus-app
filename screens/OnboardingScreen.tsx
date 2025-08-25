import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../types/theme";
import OnboardingIllustration from "../components/OnboardingIllustration";

const { width } = Dimensions.get("window");

interface OnboardingStep {
  id: number;
  title: string;
  message: string;
  actionText: string;
}

const onboardingSteps: OnboardingStep[] = [
  {
    id: 1,
    title: "Welcome to Bible Focus",
    message: "Social media is taking you away from God",
    actionText: "Continue",
  },
  {
    id: 2,
    title: "Your Spiritual Journey",
    message: "Bible Focus can help you get back on your spiritual journey",
    actionText: "Continue",
  },
  {
    id: 3,
    title: "Focus & Build",
    message: "Block distracting apps: Set aside time to spend with God and build your church",
    actionText: "Continue",
  },
  {
    id: 4,
    title: "Sustainable Habits",
    message: "A gentle way to create sustainable habits and bring God back into your day",
    actionText: "Get Started",
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const progress = ((currentStep + 1) / onboardingSteps.length) * 100;

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const currentStepData = onboardingSteps[currentStep];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.cream]}
        style={styles.gradient}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {currentStep + 1} of {onboardingSteps.length}
          </Text>
        </View>

        {/* Skip Button */}
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.content}>
          {/* Custom Illustration */}
          <View style={styles.illustrationContainer}>
            <OnboardingIllustration step={currentStep} size={140} />
          </View>

          {/* Title */}
          <Text style={styles.title}>{currentStepData.title}</Text>

          {/* Message */}
          <Text style={styles.message}>{currentStepData.message}</Text>

          {/* Action Button */}
          <TouchableOpacity style={styles.actionButton} onPress={handleNext}>
            <Text style={styles.actionButtonText}>
              {currentStepData.actionText}
            </Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color={theme.colors.surface}
            />
          </TouchableOpacity>
        </View>

        {/* Navigation Dots */}
        <View style={styles.dotsContainer}>
          {onboardingSteps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentStep && styles.activeDot,
              ]}
            />
          ))}
        </View>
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
  progressContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginTop: theme.spacing.sm,
  },
  skipButton: {
    position: "absolute",
    top: theme.spacing.xl,
    right: theme.spacing.lg,
    zIndex: 1,
  },
  skipText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.primary,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  illustrationContainer: {
    marginBottom: theme.spacing.xl,
    alignItems: "center",
  },
  title: {
    fontSize: theme.typography.h1.fontSize,
    fontWeight: theme.typography.h1.fontWeight as any,
    color: theme.colors.primary,
    textAlign: "center",
    marginBottom: theme.spacing.lg,
  },
  message: {
    fontSize: theme.typography.h3.fontSize,
    color: theme.colors.text,
    textAlign: "center",
    lineHeight: theme.typography.h3.lineHeight,
    marginBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  actionButtonText: {
    color: theme.colors.surface,
    fontSize: theme.typography.h3.fontSize,
    fontWeight: "bold",
    marginRight: theme.spacing.sm,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    paddingBottom: theme.spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.border,
    marginHorizontal: theme.spacing.xs,
  },
  activeDot: {
    backgroundColor: theme.colors.primary,
    width: 24,
  },
});

export default OnboardingScreen;
