import { initializeApp, getApps } from "firebase/app"
import { getDatabase } from "firebase/database"

const firebaseConfig = {
  apiKey: "AIzaSyCmy7v-SD3UxDIpX9rlJd-U-pkJCxYNZHM",
  authDomain: "center-project-4a46a.firebaseapp.com",
  databaseURL: "https://center-project-4a46a-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "center-project-4a46a",
  storageBucket: "center-project-4a46a.firebasestorage.app",
  messagingSenderId: "853991413442",
  appId: "1:853991413442:web:7cb934be9d1a4150088d5b",
  measurementId: "G-N81QEMCC9P"
};

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)


export const db = getDatabase(app)

