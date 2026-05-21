import { Platform } from "react-native";

export const CONFIG = {
  API_BASE_URL: 'https://khidmatai-backend-xxxx-as.a.run.app',
  FIREBASE_CONFIG: {
    apiKey: "AIzaSyA29LkeZozJW5JwLKvdMGMG-7UnF_5iTFA",
    authDomain: "khidmatai.firebaseapp.com",
    projectId: "khidmatai",
    storageBucket: "khidmatai.firebasestorage.app",
    messagingSenderId: "1091625548497",
    appId: Platform.select({
      ios: "1:1091625548497:ios:6deb48e19b9a7d2c9923f0",
      android: "1:1091625548497:android:5bdda35dc1ffb8479923f0",
    }),
  },
  IS_PRODUCTION: true
};
