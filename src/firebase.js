import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDYXGHzeo5IzX9SqYN8cuEd3HXrI2y1Rfo",
  authDomain: "greenshare-ae2-9da07.firebaseapp.com",
  projectId: "greenshare-ae2-9da07",
  storageBucket: "greenshare-ae2-9da07.firebasestorage.app",
  messagingSenderId: "671271733419",
  appId: "1:671271733419:web:1ad74664a3a1ec58270fee"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;