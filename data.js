import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
// Inga thaan puthu functions ah import panrom
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCXT4nI0Eim4OlIWfSoaf3YYZvhjXYChes",
  authDomain: "nowfal-efx.firebaseapp.com",
  projectId: "nowfal-efx",
  storageBucket: "nowfal-efx.firebasestorage.app",
  messagingSenderId: "659182925710",
  appId: "1:659182925710:web:beefe05112e74dbcbdd6df",
  measurementId: "G-282W66WLHP"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// Inga antha functions ah namma app ku export panrom
export { collection, addDoc, getDocs, doc, updateDoc, deleteDoc };