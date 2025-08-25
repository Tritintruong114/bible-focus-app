import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { OnboardingProvider, useOnboarding } from "./context/OnboardingContext";
import { TimerProvider } from "./context/TimerContext";
import { GardenProvider } from "./context/GardenContext";
import { TokensProvider } from "./context/TokensContext";
import { SettingsProvider } from "./context/SettingsContext";
import { DataProvider } from "./context/DataContext";
import { theme } from "./types/theme";

// Screens
import HomeScreen from "./screens/HomeScreen";
import TimerScreen from "./screens/TimerScreen";
import StatsScreen from "./screens/StatsScreen";
import SettingsScreen from "./screens/SettingsScreen";
import LoginScreen from "./screens/LoginScreen";
import SignUpScreen from "./screens/SignUpScreen";
import OnboardingScreen from "./screens/OnboardingScreen";

// Components
import LoadingScreen from "./components/LoadingScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Timer") {
            iconName = focused ? "timer" : "timer-outline";
          } else if (route.name === "Stats") {
            iconName = focused ? "stats-chart" : "stats-chart-outline";
          } else if (route.name === "Settings") {
            iconName = focused ? "settings" : "settings-outline";
          } else {
            iconName = "help-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.surface,
        headerTitleStyle: {
          fontWeight: "bold",
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Bible Focus" }}
      />
      <Tab.Screen
        name="Timer"
        component={TimerScreen}
        options={{ title: "Focus Timer" }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{ title: "Progress" }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: "Settings" }}
      />
    </Tab.Navigator>
  );
};

const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
};

const AppNavigator = () => {
  const { user, loading } = useAuth();
  const { hasCompletedOnboarding, isOnboarding, completeOnboarding } =
    useOnboarding();
  const [loadingMessage, setLoadingMessage] = React.useState(
    "Initializing Bible Focus..."
  );

  React.useEffect(() => {
    if (loading) {
      const timeout = setTimeout(() => {
        setLoadingMessage("Still connecting... Please wait");
      }, 5000);

      const timeout2 = setTimeout(() => {
        setLoadingMessage("Taking longer than expected...");
      }, 10000);

      return () => {
        clearTimeout(timeout);
        clearTimeout(timeout2);
      };
    }
  }, [loading]);

  // Show onboarding for first-time users
  if (!hasCompletedOnboarding && !isOnboarding) {
    return <OnboardingScreen onComplete={completeOnboarding} />;
  }

  // Show onboarding flow
  if (isOnboarding) {
    return <OnboardingScreen onComplete={completeOnboarding} />;
  }

  if (loading) {
    return <LoadingScreen message={loadingMessage} />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {user ? (
        <Stack.Screen name="Main" component={TabNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
};

export default function App() {
  return (
    <OnboardingProvider>
      <AuthProvider>
        <SettingsProvider>
          <DataProvider>
            <TokensProvider>
              <GardenProvider>
                <TimerProvider>
                  <NavigationContainer>
                    <StatusBar style="light" />
                    <AppNavigator />
                  </NavigationContainer>
                </TimerProvider>
              </GardenProvider>
            </TokensProvider>
          </DataProvider>
        </SettingsProvider>
      </AuthProvider>
    </OnboardingProvider>
  );
}
