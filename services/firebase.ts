import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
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

// Initialize Firebase app (prevent multiple initialization)
const app =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Auth - Firebase v12 will work with memory persistence
// The warning is cosmetic but authentication will still function
const auth = getAuth(app);

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
export default app;
