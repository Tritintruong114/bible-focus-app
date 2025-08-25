import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface OnboardingContextType {
  hasCompletedOnboarding: boolean;
  isOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
  startOnboarding: () => void;
  resetOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(
  undefined
);

export const useOnboarding = () => {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error("useOnboarding must be used within an OnboardingProvider");
  }
  return context;
};

interface OnboardingProviderProps {
  children: React.ReactNode;
}

export const OnboardingProvider: React.FC<OnboardingProviderProps> = ({
  children,
}) => {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load onboarding status from storage
  useEffect(() => {
    const loadOnboardingStatus = async () => {
      try {
        const status = await AsyncStorage.getItem("onboarding_completed");
        setHasCompletedOnboarding(status === "true");
      } catch (error) {
        console.error("Error loading onboarding status:", error);
        // Default to false if there's an error
        setHasCompletedOnboarding(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadOnboardingStatus();
  }, []);

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem("onboarding_completed", "true");
      setHasCompletedOnboarding(true);
      setIsOnboarding(false);
    } catch (error) {
      console.error("Error saving onboarding status:", error);
    }
  };

  const startOnboarding = () => {
    setIsOnboarding(true);
  };

  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem("onboarding_completed");
      setHasCompletedOnboarding(false);
      setIsOnboarding(false);
    } catch (error) {
      console.error("Error resetting onboarding status:", error);
    }
  };

  const contextValue: OnboardingContextType = {
    hasCompletedOnboarding,
    isOnboarding,
    completeOnboarding,
    startOnboarding,
    resetOnboarding,
  };

  if (isLoading) {
    // Return null or a loading component while checking storage
    return null;
  }

  return (
    <OnboardingContext.Provider value={contextValue}>
      {children}
    </OnboardingContext.Provider>
  );
};
