# Local Development Setup Guide

This guide explains how to run EcoSnap locally on your machine using **only Firebase** (no PostgreSQL required).

## Prerequisites

- Node.js 18+ and npm installed
- A Firebase project (free tier works fine)
- API keys for external services

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd ecosnap
npm install
```

### 2. Create Your `.env` File

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

**Required variables** for local development:

```env
# Firebase Configuration (from Firebase Console → Project Settings)
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id_here
VITE_FIREBASE_APP_ID=your_firebase_app_id_here

# Firebase Admin SDK (base64-encoded service account JSON)
FIREBASE_ADMIN_CREDENTIALS=your_base64_encoded_service_account_json_here

# AI Services
GEMINI_API_KEY=your_google_gemini_api_key_here
XAI_API_KEY=your_xai_grok_api_key_here

# Google Maps
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

# Environment
NODE_ENV=development
```

### 3. Get Firebase Admin Credentials

The backend needs Firebase Admin SDK credentials to verify user tokens and access Firestore.

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the gear icon → **Project Settings**
4. Navigate to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Save the downloaded JSON file securely
7. Convert it to base64 and add to `.env`:

**On Mac/Linux:**
```bash
base64 -i path/to/your-service-account.json | tr -d '\n'
```

**On Windows (PowerShell):**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("path\to\your-service-account.json"))
```

8. Copy the output and paste it as `FIREBASE_ADMIN_CREDENTIALS` in your `.env` file

**⚠️ IMPORTANT**: Never commit the service account JSON or the `.env` file to git!

### 4. Configure Firebase

#### Set up Authentication:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Sign-in method**
4. Enable:
   - **Google** sign-in provider
   - **Email/Password** sign-in provider

#### Configure Firestore Database:

1. Navigate to **Firestore Database** → **Create database**
2. Start in **test mode** (we'll add security rules next)
3. Choose your preferred location (use `us-central` if unsure)

#### Set up Firestore Security Rules:

Go to **Firestore** → **Rules** and paste these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper function to check if user is the owner
    function isOwner(userId) {
      return request.auth.uid == userId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if true;
      allow write: if isSignedIn() && isOwner(userId);
    }
    
    // Reports collection
    match /reports/{reportId} {
      allow read: if true;
      allow create: if isSignedIn();
      allow update, delete: if isSignedIn() && isOwner(resource.data.userId);
    }
    
    // Likes collection
    match /likes/{likeId} {
      allow read: if true;
      allow create, delete: if isSignedIn();
    }
    
    // Report likes counter collection
    match /reportLikes/{reportId} {
      allow read: if true;
      allow write: if isSignedIn();
    }
    
    // Verifications collection
    match /verifications/{verificationId} {
      allow read: if true;
      allow create: if isSignedIn();
    }
    
    // Comments collection
    match /comments/{commentId} {
      allow read: if true;
      allow create: if isSignedIn();
      allow delete: if isSignedIn() && isOwner(resource.data.userId);
    }
    
    // User plants (EcoDex) collection
    match /userPlants/{plantId} {
      allow read: if true;
      allow create: if isSignedIn();
      allow delete: if isSignedIn() && isOwner(resource.data.userId);
    }
    
    // Friends collection
    match /friends/{friendId} {
      allow read: if true;
      allow create, delete: if isSignedIn();
    }
    
    // Notifications collection
    match /notifications/{notificationId} {
      allow read: if isSignedIn() && isOwner(resource.data.userId);
      allow create: if isSignedIn();
      allow update: if isSignedIn() && isOwner(resource.data.userId);
    }
  }
}
```

#### Create Required Firestore Index:

1. Go to **Firestore** → **Indexes** → **Composite**
2. Click **Add Index** and create:
   - **Collection ID**: `likes`
   - **Fields to index**:
     - `userId` (Ascending)
     - `reportId` (Ascending)
   - **Query scope**: Collection

### 5. Set Up Firebase Storage (For Image Uploads)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Storage** → **Get started**
4. Choose **Start in test mode** (we'll add security rules later)
5. Select your storage location (use same region as Firestore if possible)

#### Set up Storage Security Rules:

Go to **Storage** → **Rules** and paste:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to upload images
    match /reports/{reportId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /verifications/{verificationId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    match /profiles/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

All image uploads are handled client-side using the Firebase Storage SDK.

### 6. Run the Application

```bash
npm run dev
```

The app will start on `http://localhost:5000`

## How It Works

### Firebase-Only Architecture

The backend uses Firebase exclusively for all services:

- **Firestore**: NoSQL database for all application data
- **Firebase Auth**: User authentication (Google + email/password)
- **Firebase Storage**: Client-side image uploads
- **Firebase Admin SDK**: Server-side token verification and Firestore access

In `server/storage.ts`:
```typescript
// Single Firestore storage implementation
export const storage: IStorage = new FirestoreStorage();
```

### Authentication Flow

1. Frontend uses Firebase Authentication (Google Sign-In or Email/Password)
2. User logs in and receives a Firebase ID token
3. Frontend sends this token in `Authorization: Bearer <token>` header
4. Backend verifies the token using Firebase Admin SDK
5. All API requests are authenticated with Firebase tokens

## Troubleshooting

### "Missing permissions" errors in Firestore

Make sure you've set up the Firestore security rules correctly (see step 3 above).

### "Composite index required" error

Create the required index for the `likes` collection:
- Go to the error message link in your browser console
- Click "Create index" 
- Wait 2-3 minutes for indexing to complete

### Firebase config not loading

Check that your `.env` file has all the `VITE_FIREBASE_*` variables and restart the dev server.

### API requests failing with 401 Unauthorized

Make sure you're logged in. The backend requires authentication for most API endpoints.


## Next Steps

- Test the authentication flow
- Create some test reports
- Check the leaderboard
- Explore the EcoDex (plant collection)

For deployment to production, see `DEPLOYMENT.md`.
