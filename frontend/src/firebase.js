import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyACeE3xVpZHTpLrW3eK5q-GLDpn0w_5-a4",
  authDomain: "ai-mock-interview-system-56f66.firebaseapp.com",
  projectId: "ai-mock-interview-system-56f66",
  storageBucket: "ai-mock-interview-system-56f66.firebasestorage.app",
  messagingSenderId: "659211943745",
  appId: "1:659211943745:web:0e5fc813bae0d33c0aabc0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();