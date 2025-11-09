// Firebase configuration based on blueprint:firebase_barebones_javascript
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  addDoc,
  deleteDoc,
  updateDoc,
  increment,
  serverTimestamp,
  orderBy,
  limit
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim()}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: "greenview-53f3d.appspot.com",
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
};

console.log('Firebase config:', {
  apiKey: firebaseConfig.apiKey ? `${firebaseConfig.apiKey.substring(0, 10)}...` : 'missing',
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  appId: firebaseConfig.appId ? `${firebaseConfig.appId.substring(0, 10)}...` : 'missing'
});

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

const googleProvider = new GoogleAuthProvider();

// Auth functions
export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

export const signInWithEmail = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const signUpWithEmail = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

export const logOut = () => signOut(auth);

export const onAuthChange = (callback: (user: FirebaseUser | null) => void) =>
  onAuthStateChanged(auth, callback);

// Firestore functions for likes
export const toggleLike = async (userId: string, reportId: string) => {
  const likesRef = collection(db, "likes");
  const q = query(likesRef, where("userId", "==", userId), where("reportId", "==", reportId));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    // Unlike
    const likeDoc = querySnapshot.docs[0];
    await deleteDoc(doc(db, "likes", likeDoc.id));
    
    // Decrement like count
    const reportRef = doc(db, "reportLikes", reportId);
    await updateDoc(reportRef, {
      count: increment(-1)
    });
    
    return false;
  } else {
    // Like
    await addDoc(collection(db, "likes"), {
      userId,
      reportId,
      createdAt: serverTimestamp()
    });
    
    // Increment like count
    const reportRef = doc(db, "reportLikes", reportId);
    const reportDoc = await getDoc(reportRef);
    
    if (reportDoc.exists()) {
      await updateDoc(reportRef, {
        count: increment(1)
      });
    } else {
      await setDoc(reportRef, {
        count: 1
      });
    }
    
    return true;
  }
};

export const hasUserLiked = async (userId: string, reportId: string) => {
  const likesRef = collection(db, "likes");
  const q = query(likesRef, where("userId", "==", userId), where("reportId", "==", reportId));
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};

export const getLikeCount = async (reportId: string) => {
  const reportRef = doc(db, "reportLikes", reportId);
  const reportDoc = await getDoc(reportRef);
  return reportDoc.exists() ? reportDoc.data().count : 0;
};

// Firestore functions for comments
export const addComment = async (userId: string, reportId: string, text: string, username: string, userAvatar?: string) => {
  await addDoc(collection(db, "comments"), {
    userId,
    reportId,
    text,
    username,
    userAvatar,
    createdAt: serverTimestamp()
  });
};

export const getComments = async (reportId: string) => {
  const commentsRef = collection(db, "comments");
  const q = query(commentsRef, where("reportId", "==", reportId));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// Firestore functions for user profiles
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  photoURL?: string;
  totalPoints: number;
  createdAt: any;
}

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userRef = doc(db, "users", uid);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    return userDoc.data() as UserProfile;
  }
  return null;
};

export const createUserProfile = async (uid: string, email: string, displayName: string, username: string, photoURL?: string) => {
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, {
    uid,
    email,
    displayName,
    username,
    photoURL: photoURL || null,
    totalPoints: 0,
    createdAt: serverTimestamp()
  });
};

export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>) => {
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, updates);
};

export const checkUsernameAvailable = async (username: string): Promise<boolean> => {
  const usersRef = collection(db, "users");
  const q = query(usersRef, where("username", "==", username));
  const querySnapshot = await getDocs(q);
  return querySnapshot.empty;
};

// Firestore functions for reports
export interface Report {
  id: string;
  userId: string;
  username: string;
  userPhotoURL?: string;
  classification: "pollution" | "plant";
  imageUrl: string;
  title: string;
  description: string;
  location: string;
  latitude?: number;
  longitude?: number;
  severity?: number;
  pollutionType?: string;
  speciesName?: string;
  scientificName?: string;
  family?: string;
  nativeRegion?: string;
  habitat?: string;
  rarity?: "common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic" | "mythic";
  trustScore: number;
  pointsAwarded: number;
  createdAt: any;
}

export const createReport = async (
  userId: string,
  username: string,
  reportData: {
    classification: "pollution" | "plant";
    imageUrl: string;
    title: string;
    description: string;
    location: string;
    latitude?: number;
    longitude?: number;
    severity?: number;
    pollutionType?: string;
    speciesName?: string;
    scientificName?: string;
    family?: string;
    nativeRegion?: string;
    habitat?: string;
    rarity?: "common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic" | "mythic";
    pointsAwarded: number;
  },
  userPhotoURL?: string
): Promise<string> => {
  const reportsRef = collection(db, "reports");
  const docRef = await addDoc(reportsRef, {
    userId,
    username,
    userPhotoURL: userPhotoURL ?? null,
    classification: reportData.classification,
    imageUrl: reportData.imageUrl,
    title: reportData.title,
    description: reportData.description,
    location: reportData.location,
    latitude: reportData.latitude ?? null,
    longitude: reportData.longitude ?? null,
    severity: reportData.severity ?? null,
    pollutionType: reportData.pollutionType ?? null,
    speciesName: reportData.speciesName ?? null,
    scientificName: reportData.scientificName ?? null,
    family: reportData.family ?? null,
    nativeRegion: reportData.nativeRegion ?? null,
    habitat: reportData.habitat ?? null,
    rarity: reportData.rarity ?? null,
    trustScore: 1.0,
    pointsAwarded: reportData.pointsAwarded,
    createdAt: serverTimestamp()
  });
  
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    totalPoints: increment(reportData.pointsAwarded)
  });
  
  return docRef.id;
};

export const getReports = async (maxReports: number = 50): Promise<Report[]> => {
  const reportsRef = collection(db, "reports");
  const q = query(reportsRef, orderBy("createdAt", "desc"), limit(maxReports));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Report));
};

export const getUserReports = async (userId: string): Promise<Report[]> => {
  const reportsRef = collection(db, "reports");
  const q = query(reportsRef, where("userId", "==", userId), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Report));
};

// Firestore functions for user plants (EcoDex)
export interface UserPlant {
  id: string;
  userId: string;
  reportId: string;
  speciesName: string;
  scientificName: string;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic" | "mythic";
  imageUrl: string;
  pointsAwarded: number;
  discoveredAt: any;
}

export const addPlantToEcoDex = async (
  userId: string,
  reportId: string,
  plantData: {
    speciesName: string;
    scientificName: string;
    rarity: "common" | "uncommon" | "rare" | "epic" | "legendary" | "exotic" | "mythic";
    imageUrl: string;
    pointsAwarded: number;
  }
): Promise<string> => {
  const plantsRef = collection(db, "userPlants");
  const q = query(plantsRef, where("userId", "==", userId), where("speciesName", "==", plantData.speciesName));
  const existing = await getDocs(q);
  
  if (!existing.empty) {
    return existing.docs[0].id;
  }
  
  const docRef = await addDoc(plantsRef, {
    userId,
    reportId,
    speciesName: plantData.speciesName,
    scientificName: plantData.scientificName,
    rarity: plantData.rarity,
    imageUrl: plantData.imageUrl,
    pointsAwarded: plantData.pointsAwarded,
    discoveredAt: serverTimestamp()
  });
  
  return docRef.id;
};

export const getUserPlants = async (userId: string): Promise<UserPlant[]> => {
  try {
    console.log('getUserPlants called for userId:', userId);
    const plantsRef = collection(db, "userPlants");
    const q = query(plantsRef, where("userId", "==", userId), orderBy("discoveredAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    const plants = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as UserPlant));
    
    console.log('getUserPlants returning:', plants.length, 'plants');
    return plants;
  } catch (error) {
    console.error('Error in getUserPlants:', error);
    throw error;
  }
};

// Check if user already has this plant species
export const checkPlantDuplicate = async (userId: string, speciesName: string): Promise<boolean> => {
  try {
    console.log('checkPlantDuplicate - checking for:', { userId, speciesName });
    const plantsRef = collection(db, "userPlants");
    const q = query(plantsRef, where("userId", "==", userId), where("speciesName", "==", speciesName));
    const querySnapshot = await getDocs(q);
    console.log('checkPlantDuplicate - found', querySnapshot.size, 'matching plants');
    const isDuplicate = !querySnapshot.empty;
    console.log('checkPlantDuplicate - returning', isDuplicate);
    return isDuplicate;
  } catch (error) {
    console.error('checkPlantDuplicate - error:', error);
    // On error, don't block submission (fail open)
    return false;
  }
};

// Check if similar pollution report was already created recently (within 24 hours at same location)
export const checkPollutionDuplicate = async (
  userId: string, 
  pollutionType: string, 
  location: string
): Promise<boolean> => {
  const reportsRef = collection(db, "reports");
  const oneDayAgo = new Date();
  oneDayAgo.setHours(oneDayAgo.getHours() - 24);
  
  const q = query(
    reportsRef, 
    where("userId", "==", userId),
    where("classification", "==", "pollution"),
    where("pollutionType", "==", pollutionType),
    where("location", "==", location)
  );
  
  const querySnapshot = await getDocs(q);
  
  // Check if any reports are within the last 24 hours
  const recentReports = querySnapshot.docs.filter(doc => {
    const data = doc.data();
    if (data.createdAt && data.createdAt.toDate) {
      const reportDate = data.createdAt.toDate();
      return reportDate > oneDayAgo;
    }
    return false;
  });
  
  return recentReports.length > 0;
};

// Delete a report (and associated plant if applicable)
export const deleteReport = async (reportId: string, userId: string): Promise<void> => {
  const reportRef = doc(db, "reports", reportId);
  const reportSnap = await getDoc(reportRef);
  
  let pointsToDeduct = 0;
  let reportExists = reportSnap.exists();
  
  // If report exists, verify ownership and delete it
  if (reportExists) {
    const reportData = reportSnap.data()!;
    
    // Verify ownership
    if (reportData.userId !== userId) {
      throw new Error("You can only delete your own reports");
    }
    
    pointsToDeduct = reportData.pointsAwarded || 0;
    
    // Delete the report
    await deleteDoc(reportRef);
  }
  
  // Always try to delete from userPlants collection (in case report is missing but plant entry exists)
  const plantsRef = collection(db, "userPlants");
  const q = query(
    plantsRef, 
    where("userId", "==", userId),
    where("reportId", "==", reportId)
  );
  const plantsSnapshot = await getDocs(q);
  
  // If we found plant entries, delete them and use their points if report didn't exist
  for (const plantDoc of plantsSnapshot.docs) {
    const plantData = plantDoc.data();
    
    // Verify ownership
    if (plantData.userId !== userId) {
      throw new Error("You can only delete your own plants");
    }
    
    // If report didn't exist, use plant's points
    if (!reportExists) {
      pointsToDeduct = plantData.pointsAwarded || 0;
    }
    
    await deleteDoc(plantDoc.ref);
  }
  
  // If neither report nor plant was found, throw error
  if (!reportExists && plantsSnapshot.empty) {
    throw new Error("Report not found");
  }
  
  // Update user's total points
  if (pointsToDeduct > 0) {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const currentPoints = userSnap.data().totalPoints || 0;
      await updateDoc(userRef, {
        totalPoints: Math.max(0, currentPoints - pointsToDeduct)
      });
    }
  }
};

// Submit verification for a report
export const submitVerification = async (
  reportId: string,
  userId: string,
  isPositive: boolean,
  imageUrl: string,
  comment?: string
): Promise<void> => {
  // Add verification to verifications collection
  const verificationsRef = collection(db, "verifications");
  await addDoc(verificationsRef, {
    reportId,
    userId,
    isPositive,
    imageUrl,
    comment: comment || "",
    createdAt: serverTimestamp()
  });

  // Update report verification counts
  const reportRef = doc(db, "reports", reportId);
  const reportSnap = await getDoc(reportRef);
  
  if (reportSnap.exists()) {
    const updates: any = {
      verificationCount: increment(1)
    };
    
    if (isPositive) {
      updates.positiveVerifications = increment(1);
    } else {
      updates.negativeVerifications = increment(1);
    }
    
    await updateDoc(reportRef, updates);
  }
};

// Get verifications for a report
export const getVerifications = async (reportId: string) => {
  const verificationsRef = collection(db, "verifications");
  const q = query(
    verificationsRef,
    where("reportId", "==", reportId),
    orderBy("createdAt", "desc")
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// Get top users for leaderboard
export const getLeaderboard = async (limitCount: number = 10) => {
  const usersRef = collection(db, "users");
  const q = query(
    usersRef,
    orderBy("totalPoints", "desc"),
    limit(limitCount)
  );
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc, index) => {
    const data = doc.data();
    return {
      rank: index + 1,
      id: doc.id,
      username: data.username || "Unknown",
      displayName: data.displayName,
      photoURL: data.photoURL,
      totalPoints: data.totalPoints || 0
    };
  });
};

// Friends functions
export const addFriend = async (userId: string, friendId: string) => {
  await addDoc(collection(db, "friends"), {
    userId,
    friendId,
    createdAt: serverTimestamp()
  });
};

export const removeFriend = async (userId: string, friendId: string) => {
  const friendsRef = collection(db, "friends");
  const q = query(
    friendsRef,
    where("userId", "==", userId),
    where("friendId", "==", friendId)
  );
  const querySnapshot = await getDocs(q);
  
  if (!querySnapshot.empty) {
    await deleteDoc(doc(db, "friends", querySnapshot.docs[0].id));
  }
};

export const getFriends = async (userId: string) => {
  const friendsRef = collection(db, "friends");
  const q = query(friendsRef, where("userId", "==", userId));
  const querySnapshot = await getDocs(q);
  
  const friendIds = querySnapshot.docs.map(doc => doc.data().friendId);
  
  if (friendIds.length === 0) {
    return [];
  }
  
  // Get friend profiles
  const friendProfiles = [];
  for (const friendId of friendIds) {
    const userDoc = await getDoc(doc(db, "users", friendId));
    if (userDoc.exists()) {
      friendProfiles.push({
        id: userDoc.id,
        ...userDoc.data()
      });
    }
  }
  
  return friendProfiles;
};

export const isFriend = async (userId: string, friendId: string) => {
  const friendsRef = collection(db, "friends");
  const q = query(
    friendsRef,
    where("userId", "==", userId),
    where("friendId", "==", friendId)
  );
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};

export const getFriendsLeaderboard = async (userId: string) => {
  const friends = await getFriends(userId);
  
  // Sort friends by totalPoints
  const sortedFriends = friends
    .sort((a: any, b: any) => (b.totalPoints || 0) - (a.totalPoints || 0))
    .map((friend: any, index: number) => ({
      rank: index + 1,
      id: friend.id,
      username: friend.username || "Unknown",
      displayName: friend.displayName,
      photoURL: friend.photoURL,
      totalPoints: friend.totalPoints || 0
    }));
  
  return sortedFriends;
};

export const getAllUsers = async (limitCount: number = 50) => {
  const usersRef = collection(db, "users");
  const q = query(usersRef, limit(limitCount));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
