import { initializeApp } from "firebase/app";
// @ts-ignore
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";
import { Platform } from "react-native";

// Firebase config for khidmatai
const firebaseConfig = {
  apiKey: "AIzaSyA29LkeZozJW5JwLKvdMGMG-7UnF_5iTFA",
  authDomain: "khidmatai.firebaseapp.com",
  databaseURL: "https://khidmatai-default-rtdb.firebaseio.com",
  projectId: "khidmatai",
  storageBucket: "khidmatai.firebasestorage.app",
  messagingSenderId: "1091625548497",
  appId: Platform.select({
    ios: "1:1091625548497:ios:6deb48e19b9a7d2c9923f0",
    android: "1:1091625548497:android:5bdda35dc1ffb8479923f0",
    web: "1:1091625548497:web:9b32b71c2176176a9923f0"
  }),
  measurementId: "G-QR2KX722EK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export default app;
