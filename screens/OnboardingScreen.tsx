import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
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
    message:
      "Block distracting apps: Set aside time to spend with God and build your church",
    actionText: "Continue",
  },
  {
    id: 4,
    title: "Sustainable Habits",
    message:
      "A gentle way to create sustainable habits and bring God back into your day",
    actionText: "Get Started",
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollRef = useRef<ScrollView | null>(null);

  // Calculate progress based on current step and scroll position
  const progress =
    ((currentStep + 1 + scrollProgress) / onboardingSteps.length) * 100;

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      const nextIndex = currentStep + 1;
      setCurrentStep(nextIndex);
      setScrollProgress(0);
      scrollRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    scrollRef.current?.scrollTo({
      x: (onboardingSteps.length - 1) * width,
      animated: true,
    });
    setCurrentStep(onboardingSteps.length - 1);
    setScrollProgress(0);
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const currentIndex = Math.floor(offsetX / width);
    const fractionalProgress = (offsetX % width) / width;

    setCurrentStep(currentIndex);
    setScrollProgress(fractionalProgress);
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / width);
    setCurrentStep(index);
    setScrollProgress(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.cream]}
        style={styles.gradient}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {currentStep + 1} of {onboardingSteps.length}
          </Text>
        </View>

        {/* Skip Button */}
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        {/* Content - Swipable */}
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          onMomentumScrollEnd={handleMomentumEnd}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
        >
          {onboardingSteps.map((step, index) => (
            <View key={step.id} style={[styles.page, { width }]}>
              <View style={styles.content}>
                <View style={styles.illustrationContainer}>
                  <OnboardingIllustration step={index} size={140} />
                </View>
                <Text style={styles.title}>{step.title}</Text>
                <Text style={styles.message}>{step.message}</Text>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleNext}
                >
                  <Text style={styles.actionButtonText}>{step.actionText}</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={theme.colors.surface}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  gradient: {
    flex: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  progressContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    zIndex: 2,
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
    zIndex: 3,
  },
  skipText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.primary,
    fontWeight: "600",
  },
  scrollContent: {
    alignItems: "center",
    zIndex: 1,
  },
  page: {
    flex: 1,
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
});

export default OnboardingScreen;
