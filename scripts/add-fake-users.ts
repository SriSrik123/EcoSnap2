import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";

// Firebase configuration
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: `${process.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${process.env.VITE_FIREBASE_PROJECT_ID}.appspot.com`,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const fakeUsers = [
  {
    email: "eco_explorer@ecosnap.demo",
    password: "demo123456",
    displayName: "Emma Rodriguez",
    username: "eco_explorer",
    photoURL: "https://i.pravatar.cc/150?img=5",
    totalPoints: 875,
  },
  {
    email: "green_guardian@ecosnap.demo",
    password: "demo123456",
    displayName: "Marcus Chen",
    username: "green_guardian",
    photoURL: "https://i.pravatar.cc/150?img=12",
    totalPoints: 1150,
  },
  {
    email: "nature_scout@ecosnap.demo",
    password: "demo123456",
    displayName: "Aisha Patel",
    username: "nature_scout",
    photoURL: "https://i.pravatar.cc/150?img=9",
    totalPoints: 650,
  },
  {
    email: "planet_protector@ecosnap.demo",
    password: "demo123456",
    displayName: "James Wilson",
    username: "planet_protector",
    photoURL: "https://i.pravatar.cc/150?img=15",
    totalPoints: 420,
  },
];

async function addFakeUsers() {
  console.log("Adding fake users to Firestore...");
  
  for (const user of fakeUsers) {
    try {
      // Create auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        user.email,
        user.password
      );
      
      const uid = userCredential.user.uid;
      
      // Create user profile in Firestore
      await setDoc(doc(db, "users", uid), {
        uid,
        email: user.email,
        displayName: user.displayName,
        username: user.username,
        photoURL: user.photoURL,
        totalPoints: user.totalPoints,
        createdAt: serverTimestamp(),
      });
      
      console.log(`✓ Created user: ${user.username} (${user.email})`);
    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        console.log(`- User already exists: ${user.username}`);
      } else {
        console.error(`✗ Error creating ${user.username}:`, error.message);
      }
    }
  }
  
  console.log("\nFake users setup complete!");
  process.exit(0);
}

addFakeUsers().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
