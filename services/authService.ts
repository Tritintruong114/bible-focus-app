import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { User } from "../types";

export class AuthService {
  static async signUp(
    email: string,
    password: string,
    displayName: string
  ): Promise<User> {
    console.log("AuthService.signUp called with:", { email, displayName });
    try {
      console.log("Creating user with Firebase Auth...");
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      console.log("Firebase user created:", user.uid);

      // Update profile with display name
      console.log("Updating user profile...");
      await updateProfile(user, { displayName });

      // Create user document in Firestore
      const userData: User = {
        id: user.uid,
        email: user.email!,
        displayName,
        createdAt: new Date(),
        lastLoginAt: new Date(),
        subscriptionStatus: "free",
        timezone: "UTC",
        language: "en",
        preferences: {
          theme: "auto",
          notifications: {
            enabled: true,
            focusReminders: true,
            dailyDevotional: true,
            weeklyProgress: true,
            prayerReminders: true,
            soundEnabled: true,
            vibrationEnabled: true,
          },
          privacy: {
            shareProgress: false,
            shareGarden: false,
            shareStats: false,
            allowAnalytics: true,
          },
          accessibility: {
            fontSize: "medium",
            highContrast: false,
            reduceMotion: false,
            screenReader: false,
          },
        },
      };

      console.log("Creating user document in Firestore...");
      await setDoc(doc(db, "users", user.uid), userData);
      console.log("User document created successfully");
      return userData;
    } catch (error) {
      console.error("AuthService.signUp error:", error);
      throw new Error(`Sign up failed: ${error}`);
    }
  }

  static async signIn(email: string, password: string): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        // Update last login
        await setDoc(
          doc(db, "users", user.uid),
          {
            ...userData,
            lastLoginAt: new Date(),
          },
          { merge: true }
        );
        return { ...userData, lastLoginAt: new Date() };
      } else {
        throw new Error("User document not found");
      }
    } catch (error) {
      throw new Error(`Sign in failed: ${error}`);
    }
  }

  static async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      throw new Error(`Sign out failed: ${error}`);
    }
  }

  static async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw new Error(`Password reset failed: ${error}`);
    }
  }

  static async getCurrentUser(): Promise<User | null> {
    const user = auth.currentUser;
    if (!user) return null;

    try {
      // Check if we have cached user data first
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        // Update last login time if it's been more than 1 hour
        const lastLogin = userData.lastLoginAt;
        const now = new Date();
        let lastLoginTime: Date;

        if (lastLogin instanceof Date) {
          lastLoginTime = lastLogin;
        } else if (
          lastLogin &&
          typeof lastLogin === "object" &&
          "toDate" in lastLogin
        ) {
          // Handle Firestore Timestamp
          lastLoginTime = (lastLogin as any).toDate();
        } else {
          lastLoginTime = new Date(0); // Fallback to epoch
        }
        if (
          !lastLogin ||
          now.getTime() - lastLoginTime.getTime() > 60 * 60 * 1000
        ) {
          // Update last login asynchronously without blocking
          setDoc(
            doc(db, "users", user.uid),
            {
              lastLoginAt: now,
            },
            { merge: true }
          ).catch(console.error);

          return { ...userData, lastLoginAt: now };
        }
        return userData;
      }
    } catch (error) {
      console.error("❌ Error getting current user:", error);
    }
    return null;
  }
}
