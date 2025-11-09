import { type User, type InsertUser, type UpsertUser, type Report, type InsertReport, type Verification, type InsertVerification, type Like, type InsertLike, type UserPlant, type InsertUserPlant, type Notification, type InsertNotification } from "@shared/schema";
import { firestore } from "./firebaseAdmin";

// Helper function to convert Firestore Timestamp fields to Date objects
function convertTimestamps(data: any): any {
  if (!data) return data;
  
  const converted = { ...data };
  
  // Convert Firestore Timestamps to Dates
  for (const key in converted) {
    if (converted[key] && typeof converted[key] === 'object') {
      // Check if it's a Firestore Timestamp
      if (converted[key].toDate && typeof converted[key].toDate === 'function') {
        converted[key] = converted[key].toDate();
      }
    }
  }
  
  return converted;
}

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPoints(userId: string, pointsDelta: number): Promise<void>;
  
  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getReport(id: string): Promise<Report | undefined>;
  getReportsByUser(userId: string): Promise<Report[]>;
  getFeedReports(limit?: number): Promise<Report[]>;
  getNearbyReports(latitude: number, longitude: number, radiusKm?: number): Promise<Report[]>;
  updateReportTrustScore(reportId: string, trustScore: number): Promise<void>;
  updateReportVerificationCount(reportId: string, isPositive: boolean): Promise<void>;
  incrementReportLikes(reportId: string): Promise<void>;
  decrementReportLikes(reportId: string): Promise<void>;
  
  // Verification operations
  createVerification(verification: InsertVerification): Promise<Verification>;
  getVerificationsByReport(reportId: string): Promise<Verification[]>;
  hasUserVerifiedReport(userId: string, reportId: string): Promise<boolean>;
  
  // Like operations
  createLike(like: InsertLike): Promise<Like>;
  deleteLike(userId: string, reportId: string): Promise<void>;
  hasUserLikedReport(userId: string, reportId: string): Promise<boolean>;
  
  // UserPlant operations
  addUserPlant(plant: InsertUserPlant): Promise<UserPlant>;
  getUserPlants(userId: string): Promise<UserPlant[]>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string): Promise<void>;
  
  // Leaderboard operations
  getGlobalLeaderboard(limit?: number): Promise<User[]>;
}

// Firebase Firestore storage implementation
export class FirestoreStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const userDoc = await firestore.collection('users').doc(id).get();
    if (!userDoc.exists) return undefined;
    return { id: userDoc.id, ...convertTimestamps(userDoc.data()) } as User;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const snapshot = await firestore.collection('users').where('email', '==', email).limit(1).get();
    if (snapshot.empty) return undefined;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...convertTimestamps(doc.data()) } as User;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const userRef = firestore.collection('users').doc(userData.id);
    const doc = await userRef.get();
    const existingPoints = doc.exists ? (doc.data()?.totalPoints || 0) : 0;
    
    await userRef.set({
      ...userData,
      totalPoints: existingPoints,
      updatedAt: new Date(),
    }, { merge: true });
    
    const updatedDoc = await userRef.get();
    return { id: updatedDoc.id, ...convertTimestamps(updatedDoc.data()) } as User;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const docRef = await firestore.collection('users').add({
      ...insertUser,
      totalPoints: 0,
      createdAt: new Date(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...convertTimestamps(doc.data()) } as User;
  }

  async updateUserPoints(userId: string, pointsDelta: number): Promise<void> {
    const userRef = firestore.collection('users').doc(userId);
    await firestore.runTransaction(async (transaction) => {
      const doc = await transaction.get(userRef);
      const currentPoints = doc.data()?.totalPoints || 0;
      transaction.update(userRef, { totalPoints: currentPoints + pointsDelta });
    });
  }

  // Report operations
  async createReport(insertReport: InsertReport): Promise<Report> {
    const docRef = await firestore.collection('reports').add({
      ...insertReport,
      trustScore: 1.0,
      verificationCount: 0,
      positiveVerifications: 0,
      negativeVerifications: 0,
      likes: 0,
      createdAt: new Date(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...convertTimestamps(doc.data()) } as Report;
  }

  async getReport(id: string): Promise<Report | undefined> {
    const doc = await firestore.collection('reports').doc(id).get();
    if (!doc.exists) return undefined;
    return { id: doc.id, ...convertTimestamps(doc.data()) } as Report;
  }

  async getReportsByUser(userId: string): Promise<Report[]> {
    const snapshot = await firestore.collection('reports')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as Report));
  }

  async getFeedReports(limit: number = 50): Promise<Report[]> {
    try {
      // Firestore limitation: orderBy field must match where clause field for composite ordering
      // Fetch all and filter/sort client-side for simplicity
      const snapshot = await firestore.collection('reports')
        .orderBy('createdAt', 'desc')
        .limit(limit * 2) // Fetch extra to account for filtering
        .get();
      
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as Report))
        .filter(report => (report.trustScore || 0) >= 0.3)
        .slice(0, limit);
    } catch (error) {
      console.error('Error fetching feed reports from Firestore:', error);
      return [];
    }
  }

  async getNearbyReports(latitude: number, longitude: number, radiusKm: number = 10): Promise<Report[]> {
    try {
      const latDelta = radiusKm / 111;
      const lonDelta = radiusKm / (111 * Math.cos((latitude * Math.PI) / 180));
      
      // Firestore limitation: Can only filter by one range field
      // Fetch by latitude range only, then filter by longitude client-side
      const snapshot = await firestore.collection('reports')
        .where('latitude', '>=', latitude - latDelta)
        .where('latitude', '<=', latitude + latDelta)
        .orderBy('latitude')
        .orderBy('createdAt', 'desc')
        .get();
      
      // Filter by longitude and trustScore on client side
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as Report))
        .filter(report => {
          if (!report.longitude || !report.trustScore) return false;
          if (report.trustScore < 0.3) return false;
          return report.longitude >= longitude - lonDelta && report.longitude <= longitude + lonDelta;
        });
    } catch (error) {
      console.error('Error fetching nearby reports from Firestore:', error);
      return [];
    }
  }

  async updateReportTrustScore(reportId: string, trustScore: number): Promise<void> {
    await firestore.collection('reports').doc(reportId).update({ trustScore });
  }

  async updateReportVerificationCount(reportId: string, isPositive: boolean): Promise<void> {
    const reportRef = firestore.collection('reports').doc(reportId);
    await firestore.runTransaction(async (transaction) => {
      const doc = await transaction.get(reportRef);
      const data = doc.data();
      transaction.update(reportRef, {
        verificationCount: (data?.verificationCount || 0) + 1,
        positiveVerifications: isPositive ? (data?.positiveVerifications || 0) + 1 : data?.positiveVerifications || 0,
        negativeVerifications: !isPositive ? (data?.negativeVerifications || 0) + 1 : data?.negativeVerifications || 0,
      });
    });
  }

  async incrementReportLikes(reportId: string): Promise<void> {
    const reportRef = firestore.collection('reports').doc(reportId);
    await firestore.runTransaction(async (transaction) => {
      const doc = await transaction.get(reportRef);
      const currentLikes = doc.data()?.likes || 0;
      transaction.update(reportRef, { likes: currentLikes + 1 });
    });
  }

  async decrementReportLikes(reportId: string): Promise<void> {
    const reportRef = firestore.collection('reports').doc(reportId);
    await firestore.runTransaction(async (transaction) => {
      const doc = await transaction.get(reportRef);
      const currentLikes = doc.data()?.likes || 0;
      transaction.update(reportRef, { likes: Math.max(0, currentLikes - 1) });
    });
  }

  // Verification operations
  async createVerification(insertVerification: InsertVerification): Promise<Verification> {
    const docRef = await firestore.collection('verifications').add({
      ...insertVerification,
      createdAt: new Date(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...convertTimestamps(doc.data()) } as Verification;
  }

  async getVerificationsByReport(reportId: string): Promise<Verification[]> {
    const snapshot = await firestore.collection('verifications')
      .where('reportId', '==', reportId)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as Verification));
  }

  async hasUserVerifiedReport(userId: string, reportId: string): Promise<boolean> {
    const snapshot = await firestore.collection('verifications')
      .where('userId', '==', userId)
      .where('reportId', '==', reportId)
      .limit(1)
      .get();
    return !snapshot.empty;
  }

  // Like operations
  async createLike(insertLike: InsertLike): Promise<Like> {
    const docRef = await firestore.collection('likes').add({
      ...insertLike,
      createdAt: new Date(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...convertTimestamps(doc.data()) } as Like;
  }

  async deleteLike(userId: string, reportId: string): Promise<void> {
    const snapshot = await firestore.collection('likes')
      .where('userId', '==', userId)
      .where('reportId', '==', reportId)
      .limit(1)
      .get();
    if (!snapshot.empty) {
      await snapshot.docs[0].ref.delete();
    }
  }

  async hasUserLikedReport(userId: string, reportId: string): Promise<boolean> {
    const snapshot = await firestore.collection('likes')
      .where('userId', '==', userId)
      .where('reportId', '==', reportId)
      .limit(1)
      .get();
    return !snapshot.empty;
  }

  // UserPlant operations
  async addUserPlant(insertPlant: InsertUserPlant): Promise<UserPlant> {
    const docRef = await firestore.collection('userPlants').add({
      ...insertPlant,
      discoveredAt: new Date(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...convertTimestamps(doc.data()) } as UserPlant;
  }

  async getUserPlants(userId: string): Promise<UserPlant[]> {
    const snapshot = await firestore.collection('userPlants')
      .where('userId', '==', userId)
      .orderBy('discoveredAt', 'desc')
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as UserPlant));
  }

  // Notification operations
  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const docRef = await firestore.collection('notifications').add({
      ...insertNotification,
      isRead: false,
      createdAt: new Date(),
    });
    const doc = await docRef.get();
    return { id: doc.id, ...convertTimestamps(doc.data()) } as Notification;
  }

  async getUserNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    const snapshot = await firestore.collection('notifications')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as Notification));
  }

  async markNotificationAsRead(notificationId: string): Promise<void> {
    await firestore.collection('notifications').doc(notificationId).update({ isRead: true });
  }

  // Leaderboard operations
  async getGlobalLeaderboard(limit: number = 100): Promise<User[]> {
    const snapshot = await firestore.collection('users')
      .orderBy('totalPoints', 'desc')
      .limit(limit)
      .get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...convertTimestamps(doc.data()) } as User));
  }
}

// Export single Firestore storage instance
export const storage: IStorage = new FirestoreStorage();
