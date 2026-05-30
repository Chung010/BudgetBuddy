// src/lib/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyApQST3U9T-jW3Rcg1HVoHixE8zxQ8jNKY",
  authDomain: "moblie-app-g8.firebaseapp.com",
  projectId: "moblie-app-g8",
  storageBucket: "moblie-app-g8.appspot.com",
  messagingSenderId: "5326075436",
  appId: "1:5326075436:web:bb19abf6c92306dced8389",
};

// ป้องกัน init ซ้ำเวลา reload
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// DEBUG: ดูให้ชัวร์ว่าโปรเจกต์ตรงกับที่เปิดใน Console
console.log("FB projectId:", app.options.projectId, "appId:", app.options.appId);


// Auth (ใน RN ต้อง initializeAuth ครั้งแรก จากนั้นใช้ getAuth)
let authInstance;
try {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);
export default app;

