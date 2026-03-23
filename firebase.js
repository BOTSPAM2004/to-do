import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const defaultFirebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};

const firebaseConfig = await loadFirebaseConfig();

const hasValidConfig = !Object.values(firebaseConfig).some((value) =>
  String(value).includes("YOUR_")
);

let app = null;
let db = null;
let auth = null;
let googleProvider = null;
let analytics = null;

if (hasValidConfig) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });

  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      analytics = null;
    });
}

async function loadFirebaseConfig() {
  try {
    const response = await fetch("./firebase-config.local.json", { cache: "no-store" });

    if (!response.ok) {
      return defaultFirebaseConfig;
    }

    const localConfig = await response.json();
    return { ...defaultFirebaseConfig, ...localConfig };
  } catch {
    return defaultFirebaseConfig;
  }
}

export {
  addDoc,
  analytics,
  app,
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  googleProvider,
  hasValidConfig,
  onAuthStateChanged,
  query,
  serverTimestamp,
  signInWithPopup,
  signOut,
  updateDoc,
  where,
};
