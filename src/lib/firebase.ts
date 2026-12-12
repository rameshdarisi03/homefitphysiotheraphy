import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBjEKFjyYaH9Vdm5CO87mbR0hYIRREUbow",
  authDomain: "homefitphysiotheraphy.firebaseapp.com",
  projectId: "homefitphysiotheraphy",
  storageBucket: "homefitphysiotheraphy.firebasestorage.app",
  messagingSenderId: "166071435511",
  appId: "1:166071435511:web:3c1bfe5047b637488393f2",
  measurementId: "G-1XE2FW7JRP"
};

// Initialize Firebase (safeguard for server-side rendering in Next.js)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

// Initialize Analytics conditionally
let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, db, auth, storage, analytics };
