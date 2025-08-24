import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTimer } from "../context/TimerContext";
import { theme } from "../types/theme";

const TimerScreen: React.FC = () => {
  const { state, startTimer, pauseTimer, stopTimer, resetTimer } = useTimer();

  // Extract properties from state
  const { isRunning, timeRemaining, currentSession } = state;

  // Use ref to prevent unnecessary re-renders for timer display
  const timerDisplayRef = useRef<Text>(null);
  const [displayTime, setDisplayTime] = useState("00:00");
  const displayIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [duration, setDuration] = useState("15");
  const [scripture, setScripture] = useState("");

  // Update display time smoothly every second when timer is running
  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      // Clear any existing interval
      if (displayIntervalRef.current) {
        clearInterval(displayIntervalRef.current);
      }

      // Set initial display time
      setDisplayTime(formatTime(timeRemaining));

      // Update display every second
      displayIntervalRef.current = setInterval(() => {
        setDisplayTime((prevTime) => {
          const currentSeconds =
            parseInt(prevTime.split(":")[0]) * 60 +
            parseInt(prevTime.split(":")[1]);
          if (currentSeconds > 1) {
            return formatTime(currentSeconds - 1);
          } else {
            return "00:00";
          }
        });
      }, 1000);
    } else {
      // Clear interval when timer stops
      if (displayIntervalRef.current) {
        clearInterval(displayIntervalRef.current);
        displayIntervalRef.current = null;
      }

      // Set display to current time remaining or duration
      if (isRunning) {
        setDisplayTime(formatTime(timeRemaining));
      } else {
        setDisplayTime(formatTime(parseInt(duration) * 60));
      }
    }

    // Cleanup on unmount
    return () => {
      if (displayIntervalRef.current) {
        clearInterval(displayIntervalRef.current);
      }
    };
  }, [isRunning, timeRemaining, duration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleStartTimer = () => {
    const durationNum = parseInt(duration);
    if (durationNum <= 0 || durationNum > 480) {
      // Max 8 hours
      Alert.alert(
        "Invalid Duration",
        "Please enter a duration between 1 and 480 minutes."
      );
      return;
    }
    startTimer(durationNum, "Focus Session", scripture);
  };

  const handleStopTimer = () => {
    stopTimer()
      .then(() => {
        // Timer stopped successfully
      })
      .catch((error) => {
        Alert.alert("Error", "Failed to stop timer. Please try again.");
      });
  };

  const presetDurations = [5, 15, 30, 45, 60];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.cream]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.content}>
          {/* Timer Display */}
          <View style={styles.timerContainer}>
            <Text style={styles.timerLabel}>Focus Timer</Text>
            <Text style={styles.timerDisplay}>
              {isRunning ? displayTime : formatTime(parseInt(duration) * 60)}
            </Text>
            <Text style={styles.timerStatus}>
              {isRunning ? "Focusing..." : "Ready to Start"}
            </Text>
          </View>

          {/* Duration Selection */}
          {!isRunning && (
            <View style={styles.durationContainer}>
              <Text style={styles.sectionTitle}>Set Duration</Text>
              <View style={styles.presetButtons}>
                {presetDurations.map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    style={[
                      styles.presetButton,
                      duration === preset.toString() &&
                        styles.presetButtonActive,
                    ]}
                    onPress={() => setDuration(preset.toString())}
                  >
                    <Text
                      style={[
                        styles.presetButtonText,
                        duration === preset.toString() &&
                          styles.presetButtonTextActive,
                      ]}
                    >
                      {preset}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.customDuration}>
                <Text style={styles.inputLabel}>
                  Custom Duration (minutes):
                </Text>
                <TextInput
                  style={styles.durationInput}
                  value={duration}
                  onChangeText={setDuration}
                  keyboardType="numeric"
                  placeholder="15"
                  placeholderTextColor={theme.colors.textSecondary}
                />
              </View>
            </View>
          )}

          {/* Scripture Input */}
          {!isRunning && (
            <View style={styles.scriptureContainer}>
              <Text style={styles.sectionTitle}>
                Scripture Focus (Optional)
              </Text>
              <TextInput
                style={styles.scriptureInput}
                value={scripture}
                onChangeText={setScripture}
                placeholder="e.g., Psalm 119:105"
                placeholderTextColor={theme.colors.textSecondary}
                multiline
              />
            </View>
          )}

          {/* Timer Controls */}
          <View style={styles.controlsContainer}>
            {!isRunning ? (
              <TouchableOpacity
                style={styles.startButton}
                onPress={handleStartTimer}
              >
                <Ionicons name="play" size={32} color={theme.colors.surface} />
                <Text style={styles.startButtonText}>Start Focus Session</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.runningControls}>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={pauseTimer}
                >
                  <Ionicons
                    name="pause"
                    size={24}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.controlButtonText}>Pause</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlButton, styles.stopButton]}
                  onPress={handleStopTimer}
                >
                  <Ionicons name="stop" size={24} color={theme.colors.error} />
                  <Text
                    style={[styles.controlButtonText, styles.stopButtonText]}
                  >
                    Stop
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Current Session Info */}
          {currentSession && (
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionInfoTitle}>Current Session</Text>
              <Text style={styles.sessionInfoText}>
                Duration: {currentSession.duration} minutes
              </Text>
              {currentSession.scripture && (
                <Text style={styles.sessionInfoText}>
                  Scripture: {currentSession.scripture}
                </Text>
              )}
              <Text style={styles.sessionInfoText}>
                Started:{" "}
                {currentSession.startedAt?.toLocaleTimeString() || "Unknown"}
              </Text>
            </View>
          )}

          {/* Reset Button */}
          {!isRunning && currentSession && (
            <TouchableOpacity style={styles.resetButton} onPress={resetTimer}>
              <Ionicons
                name="refresh"
                size={20}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.resetButtonText}>Reset Timer</Text>
            </TouchableOpacity>
          )}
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
  content: {
    flex: 1,
    padding: theme.spacing.md,
    justifyContent: "space-between",
  },
  timerContainer: {
    alignItems: "center",
    marginTop: theme.spacing.xl,
  },
  timerLabel: {
    fontSize: theme.typography.h3.fontSize,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  timerDisplay: {
    fontSize: 72,
    fontWeight: "bold",
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
    fontFamily: "monospace",
  },
  timerStatus: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
    fontStyle: "italic",
  },
  durationContainer: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  presetButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: theme.spacing.md,
  },
  presetButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  presetButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  presetButtonText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    fontWeight: "600",
  },
  presetButtonTextActive: {
    color: theme.colors.surface,
  },
  customDuration: {
    alignItems: "center",
  },
  inputLabel: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  durationInput: {
    width: 120,
    height: 40,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    paddingHorizontal: theme.spacing.sm,
    textAlign: "center",
    fontSize: theme.typography.body.fontSize,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
  },
  scriptureContainer: {
    marginBottom: theme.spacing.lg,
  },
  scriptureInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    fontSize: theme.typography.body.fontSize,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    textAlign: "center",
    minHeight: 40,
  },
  controlsContainer: {
    alignItems: "center",
    marginBottom: theme.spacing.lg,
  },
  startButton: {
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
  startButtonText: {
    color: theme.colors.surface,
    fontSize: theme.typography.h3.fontSize,
    fontWeight: "bold",
    marginLeft: theme.spacing.sm,
  },
  runningControls: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  controlButton: {
    alignItems: "center",
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 100,
  },
  stopButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.error,
  },
  controlButtonText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
    fontWeight: "600",
  },
  stopButtonText: {
    color: theme.colors.error,
  },
  sessionInfo: {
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
  sessionInfoTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
    textAlign: "center",
  },
  sessionInfoText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: "center",
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.sm,
  },
  resetButtonText: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
});

export default TimerScreen;
