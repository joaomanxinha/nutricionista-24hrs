// src/firebase.ts  (ou src/services/firebase.ts)
// Substitua o arquivo inteiro por este conteúdo

import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? undefined,
};

// DEBUG temporário — mostra a chave que o front está lendo em runtime
console.log("[DEBUG] import.meta.env.VITE_FIREBASE_API_KEY =", import.meta.env.VITE_FIREBASE_API_KEY);

if (!import.meta.env.VITE_FIREBASE_API_KEY) {
  console.error("[ERROR] VITE_FIREBASE_API_KEY está undefined. Verifique seu .env e reinicie o dev server.");
}

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export default app;

