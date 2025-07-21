// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAjbHMk8YtpxWb5GV96CbVOxODQDMHdees",
  authDomain: "erp---setores.firebaseapp.com",
  projectId: "erp---setores",
  storageBucket: "erp---setores.firebasestorage.app",
  messagingSenderId: "946086367547",
  appId: "1:946086367547:web:66fb6a7a1d827129a9671e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
