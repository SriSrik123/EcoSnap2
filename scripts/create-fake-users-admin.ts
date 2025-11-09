import admin from "firebase-admin";

// Initialize Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    projectId: process.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  });
}

const db = admin.firestore();

const fakeUsers = [
  {
    uid: "fake-user-001",
    email: "alex.rivers@example.com",
    displayName: "Alex Rivers",
    username: "alex_rivers",
    photoURL: "https://i.pravatar.cc/150?img=12",
    totalPoints: 450
  },
  {
    uid: "fake-user-002",
    email: "jordan.kim@example.com",
    displayName: "Jordan Kim",
    username: "jordan_kim",
    photoURL: "https://i.pravatar.cc/150?img=28",
    totalPoints: 825
  },
  {
    uid: "fake-user-003",
    email: "taylor.green@example.com",
    displayName: "Taylor Green",
    username: "taylor_green",
    photoURL: "https://i.pravatar.cc/150?img=33",
    totalPoints: 1250
  },
  {
    uid: "fake-user-004",
    email: "morgan.cruz@example.com",
    displayName: "Morgan Cruz",
    username: "morgan_cruz",
    photoURL: "https://i.pravatar.cc/150?img=47",
    totalPoints: 680
  },
  {
    uid: "fake-user-005",
    email: "casey.wong@example.com",
    displayName: "Casey Wong",
    username: "casey_wong",
    photoURL: "https://i.pravatar.cc/150?img=65",
    totalPoints: 1500
  }
];

async function createFakeUsers() {
  console.log("Creating fake users with Firebase Admin SDK...\n");

  for (const user of fakeUsers) {
    try {
      // Create user document in Firestore
      await db.collection("users").doc(user.uid).set({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        username: user.username,
        photoURL: user.photoURL,
        totalPoints: user.totalPoints,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`✓ Created user: ${user.username} (${user.totalPoints} points)`);
    } catch (error) {
      console.error(`✗ Failed to create user ${user.username}:`, error);
    }
  }

  console.log("\n✅ Fake users created successfully!");
  process.exit(0);
}

createFakeUsers().catch((error) => {
  console.error("Error creating fake users:", error);
  process.exit(1);
});
