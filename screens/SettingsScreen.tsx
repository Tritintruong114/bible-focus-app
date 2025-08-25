import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView,
  TouchableOpacity,
  Switch,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useOnboarding } from '../context/OnboardingContext';
import { theme } from '../types/theme';

const SettingsScreen: React.FC = () => {
  const { user, signOut } = useAuth();
  const { startOnboarding } = useOnboarding();
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'auto'>('auto');
  const [defaultDuration, setDefaultDuration] = useState('15');

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive', 
          onPress: signOut 
        }
      ]
    );
  };

  const handleRestartOnboarding = () => {
    Alert.alert(
      'Restart Onboarding',
      'This will show you the app introduction again. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Restart', 
          onPress: startOnboarding 
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => {
            Alert.alert('Not Implemented', 'Account deletion is not implemented in this MVP.');
          }
        }
      ]
    );
  };

  const SettingItem: React.FC<{
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
    showArrow?: boolean;
  }> = ({ icon, title, subtitle, onPress, rightElement, showArrow = true }) => (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingItemLeft}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={20} color={theme.colors.primary} />
        </View>
        <View style={styles.settingItemText}>
          <Text style={styles.settingItemTitle}>{title}</Text>
          {subtitle && (
            <Text style={styles.settingItemSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      <View style={styles.settingItemRight}>
        {rightElement}
        {showArrow && onPress && (
          <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.background, theme.colors.cream]}
        style={styles.gradient}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Profile Section */}
          <View style={styles.profileSection}>
            <View style={styles.profileHeader}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileInitial}>
                  {user?.displayName?.charAt(0) || 'U'}
                </Text>
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {user?.displayName || 'User'}
                </Text>
                <Text style={styles.profileEmail}>{user?.email}</Text>
              </View>
            </View>
          </View>

          {/* Preferences Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            
            <View style={styles.sectionCard}>
              <SettingItem
                icon="notifications"
                title="Push Notifications"
                subtitle="Get reminded to focus on God's Word"
                rightElement={
                  <Switch
                    value={notifications}
                    onValueChange={setNotifications}
                    trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                    thumbColor={theme.colors.surface}
                  />
                }
                showArrow={false}
              />
              
              <SettingItem
                icon="volume-high"
                title="Sound Effects"
                subtitle="Play sounds for timer events"
                rightElement={
                  <Switch
                    value={soundEnabled}
                    onValueChange={setSoundEnabled}
                    trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                    thumbColor={theme.colors.surface}
                  />
                }
                showArrow={false}
              />
              
              <SettingItem
                icon="color-palette"
                title="Theme"
                subtitle={`Currently: ${themeMode}`}
                onPress={() => {
                  const themes: Array<'light' | 'dark' | 'auto'> = ['light', 'dark', 'auto'];
                  const currentIndex = themes.indexOf(themeMode);
                  const nextIndex = (currentIndex + 1) % themes.length;
                  setThemeMode(themes[nextIndex]);
                }}
              />
              
              <SettingItem
                icon="timer"
                title="Default Timer Duration"
                subtitle={`${defaultDuration} minutes`}
                onPress={() => {
                  Alert.prompt(
                    'Default Duration',
                    'Enter default timer duration in minutes:',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { 
                        text: 'Set', 
                        onPress: (text) => {
                          const duration = parseInt(text || '15');
                          if (duration > 0 && duration <= 480) {
                            setDefaultDuration(duration.toString());
                          }
                        }
                      }
                    ],
                    'plain-text',
                    defaultDuration
                  );
                }}
              />
              
              <SettingItem
                icon="school"
                title="Restart Onboarding"
                subtitle="Show app introduction again"
                onPress={handleRestartOnboarding}
              />
            </View>
          </View>

          {/* Account Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>
            
            <View style={styles.sectionCard}>
              <SettingItem
                icon="person"
                title="Edit Profile"
                subtitle="Change your display name and photo"
                onPress={() => Alert.alert('Not Implemented', 'Profile editing is not implemented in this MVP.')}
              />
              
              <SettingItem
                icon="lock-closed"
                title="Change Password"
                subtitle="Update your account password"
                onPress={() => Alert.alert('Not Implemented', 'Password change is not implemented in this MVP.')}
              />
              
              <SettingItem
                icon="shield-checkmark"
                title="Privacy Settings"
                subtitle="Manage your data and privacy"
                onPress={() => Alert.alert('Not Implemented', 'Privacy settings are not implemented in this MVP.')}
              />
            </View>
          </View>

          {/* Support Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Support</Text>
            
            <View style={styles.sectionCard}>
              <SettingItem
                icon="help-circle"
                title="Help & FAQ"
                subtitle="Get help and find answers"
                onPress={() => Alert.alert('Not Implemented', 'Help section is not implemented in this MVP.')}
              />
              
              <SettingItem
                icon="mail"
                title="Contact Support"
                subtitle="Get in touch with our team"
                onPress={() => Alert.alert('Not Implemented', 'Contact support is not implemented in this MVP.')}
              />
              
              <SettingItem
                icon="star"
                title="Rate App"
                subtitle="Share your feedback"
                onPress={() => Alert.alert('Not Implemented', 'App rating is not implemented in this MVP.')}
              />
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            
            <View style={styles.sectionCard}>
              <SettingItem
                icon="information-circle"
                title="App Version"
                subtitle="1.0.0"
                showArrow={false}
              />
              
              <SettingItem
                icon="document-text"
                title="Terms of Service"
                subtitle="Read our terms and conditions"
                onPress={() => Alert.alert('Not Implemented', 'Terms of service are not implemented in this MVP.')}
              />
              
              <SettingItem
                icon="shield"
                title="Privacy Policy"
                subtitle="Learn about data collection"
                onPress={() => Alert.alert('Not Implemented', 'Privacy policy is not implemented in this MVP.')}
              />
            </View>
          </View>

          {/* Sign Out & Delete Account */}
          <View style={styles.section}>
            <View style={styles.sectionCard}>
              <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
                <Ionicons name="log-out" size={20} color={theme.colors.error} />
                <Text style={styles.signOutButtonText}>Sign Out</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.deleteAccountButton} onPress={handleDeleteAccount}>
                <Ionicons name="trash" size={20} color={theme.colors.error} />
                <Text style={styles.deleteAccountButtonText}>Delete Account</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Made with ❤️ for spiritual growth
            </Text>
            <Text style={styles.footerSubtext}>
              Bible Focus App v1.0.0
            </Text>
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
  profileSection: {
    marginBottom: theme.spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  profileInitial: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.surface,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: theme.typography.h2.fontWeight as any,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  profileEmail: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.h3.fontWeight as any,
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
    marginLeft: theme.spacing.sm,
  },
  sectionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  settingItemText: {
    flex: 1,
  },
  settingItemTitle: {
    fontSize: theme.typography.body.fontSize,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  settingItemSubtitle: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
  },
  settingItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  signOutButtonText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.error,
    fontWeight: '600',
    marginLeft: theme.spacing.sm,
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  deleteAccountButtonText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.error,
    fontWeight: '600',
    marginLeft: theme.spacing.sm,
  },
  footer: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.lg,
  },
  footerText: {
    fontSize: theme.typography.body.fontSize,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  footerSubtext: {
    fontSize: theme.typography.caption.fontSize,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});

export default SettingsScreen;
