import admin from "firebase-admin";
import type { Request, Response, NextFunction } from "express";

// Initialize Firebase Admin
if (!admin.apps.length) {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID?.trim();
  
  // Check for explicit credentials (local development)
  const credentialsBase64 = process.env.FIREBASE_ADMIN_CREDENTIALS;
  
  let credential: admin.credential.Credential | undefined;
  
  if (credentialsBase64) {
    // Decode base64 credentials and parse JSON
    try {
      const credentialsJson = Buffer.from(credentialsBase64, 'base64').toString('utf-8');
      const credentials = JSON.parse(credentialsJson);
      
      credential = admin.credential.cert(credentials);
      console.log('✓ Firebase Admin: Using explicit service account credentials');
    } catch (error) {
      console.error('✗ Firebase Admin: Failed to parse FIREBASE_ADMIN_CREDENTIALS:', error);
    }
  }
  
  // If no explicit credentials, try Application Default Credentials
  if (!credential) {
    try {
      credential = admin.credential.applicationDefault();
      console.log('✓ Firebase Admin: Using Application Default Credentials');
    } catch (error) {
      console.error('✗ Firebase Admin: Application Default Credentials not available');
      console.error('');
      console.error('FATAL: Firebase Admin requires credentials to function.');
      console.error('Please provide one of the following:');
      console.error('  1. FIREBASE_ADMIN_CREDENTIALS environment variable (base64-encoded service account JSON)');
      console.error('  2. GOOGLE_APPLICATION_CREDENTIALS environment variable (path to service account JSON)');
      console.error('');
      console.error('See LOCAL_SETUP.md for detailed instructions.');
      console.error('');
      process.exit(1);
    }
  }
  
  // Initialize with valid credentials
  admin.initializeApp({
    credential,
    projectId,
  });
  
  // Verify Firebase Admin is functional
  (async () => {
    try {
      await admin.auth().listUsers(1);
      console.log('✓ Firebase Admin: Verified - authentication service is functional');
    } catch (error) {
      console.error('✗ Firebase Admin: Failed to verify authentication service:', error);
      console.error('FATAL: Firebase Admin initialization failed. Check your credentials.');
      process.exit(1);
    }
  })();
}

export const auth = admin.auth();
export const firestore = admin.firestore();

// Middleware to verify Firebase ID token
export async function verifyFirebaseToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized - No token provided" });
    }

    const idToken = authHeader.split("Bearer ")[1];
    
    // Verify the ID token
    const decodedToken = await auth.verifyIdToken(idToken);
    
    // Attach user info to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
    };
    
    next();
  } catch (error) {
    console.error("Error verifying Firebase token:", error);
    return res.status(401).json({ error: "Unauthorized - Invalid token" });
  }
}
