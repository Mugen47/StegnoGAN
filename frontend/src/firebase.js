// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // 1. Added the Auth SDK import

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDbPrhg52VwzPk3nH8l7LsptlDDNg8eL8Y",
  authDomain: "stegogan.firebaseapp.com",
  projectId: "stegogan",
  storageBucket: "stegogan.firebasestorage.app",
  messagingSenderId: "427876362472",
  appId: "1:427876362472:web:1a6389447ce6a7da00015d",
  measurementId: "G-RTGRR02YRH"
};

// 2. Initialize Firebase
const app = initializeApp(firebaseConfig);

// 3. Initialize and EXPORT the Auth service
// This is the line that fixes your "auth not found" error!
export const auth = getAuth(app);

export default app;