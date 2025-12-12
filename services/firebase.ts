import { initializeApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

// Helper to check if a string is a placeholder or empty
const isValid = (val: string | undefined) => val && val.length > 0 && !val.includes("YOUR_");

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

let app;
let auth: Auth | undefined;
let db: Firestore | undefined;
let isFirebaseInitialized = false;

// Only initialize if we have a valid-looking API key
if (isValid(firebaseConfig.apiKey)) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    isFirebaseInitialized = true;
  } catch (error) {
    console.warn("Firebase initialization failed. Falling back to Demo Mode.", error);
  }
} else {
  console.log("No valid Firebase configuration found. App running in Demo Mode.");
}

export { auth, db, isFirebaseInitialized };