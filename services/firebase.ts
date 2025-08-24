import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, Auth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase config - replace with your actual config
const firebaseConfig = {
  apiKey: "AIzaSyDSdblUFHQRONOX00lAXu8B5wCo9KNO8Hs",
  authDomain: "bible-focus-app.firebaseapp.com",
  projectId: "bible-focus-app",
  storageBucket: "bible-focus-app.firebasestorage.app",
  messagingSenderId: "141187697384",
  appId: "1:141187697384:web:a9f658dba03e06edd3975d",
  measurementId: "G-6ZNVERD1SK",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with platform-specific persistence
let auth: Auth;
if (typeof window !== "undefined") {
  // Web platform
  auth = getAuth(app);
} else {
  // React Native platform
  try {
    const { getReactNativePersistence } = require("firebase/auth");
    const AsyncStorage = require("@react-native-async-storage/async-storage");
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    // Fallback to default auth if AsyncStorage is not available
    auth = getAuth(app);
  }
}

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;
