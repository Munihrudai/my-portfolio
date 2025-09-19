// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBP5Fcfu8Nue_Bd43xCmeKN8QhgWydO5H4",
  authDomain: "my-portfolio-98450.firebaseapp.com",
  projectId: "my-portfolio-98450",
  storageBucket: "my-portfolio-98450.firebasestorage.app",
  messagingSenderId: "397121824248",
  appId: "1:397121824248:web:382fe5554f42bd30c6220d",
  measurementId: "G-SNGXX5MTWM"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);