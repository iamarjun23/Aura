import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAbf4YTACIy6mB3qyazwuAqe9Qlx_7MsNI",
  authDomain: "aura-682df.firebaseapp.com",
  projectId: "aura-682df",
  storageBucket: "aura-682df.appspot.com",
  messagingSenderId: "447711533815",
  appId: "1:447711533815:web:2c6adfbddefd815f4a91f2",
  measurementId: "G-0WPXE1BZDV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth and get a reference to the service
export const Aura_Auth = getAuth(app);