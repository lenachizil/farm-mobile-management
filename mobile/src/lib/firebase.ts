// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getStorage } from 'firebase/storage';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBFzM7PFFQLeuv4_J4bePPOqpCq6ED_UW8",
  authDomain: "farm-management-app-a0b50.firebaseapp.com",
  projectId: "farm-management-app-a0b50",
  storageBucket: "farm-management-app-a0b50.firebasestorage.app",
  messagingSenderId: "135458265728",
  appId: "1:135458265728:web:af901dd54512c8cfdaa465"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);