# Firestore Security Rules for GreenView

## Current Issue
If you're seeing "Failed to delete plant" errors, it's likely because your Firestore security rules don't allow delete operations.

## Required Firestore Security Rules

Go to your Firebase Console → Firestore Database → Rules, and make sure you have these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && request.auth.uid == userId;
      allow delete: if request.auth != null && request.auth.uid == userId;
    }
    
    // Reports collection (both pollution and plants)
    match /reports/{reportId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && request.auth.uid == resource.data.userId;
      // IMPORTANT: Allow delete if the user owns the report
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // User Plants collection (EcoDex entries)
    match /userPlants/{plantId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && request.auth.uid == resource.data.userId;
      // IMPORTANT: Allow delete if the user owns the plant
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Likes collection
    match /likes/{likeId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Comments collection
    match /comments/{commentId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && request.auth.uid == resource.data.userId;
      allow delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
```

## Key Points

1. **Delete permissions are critical**: The `allow delete` rules for `reports` and `userPlants` must be present
2. **Ownership verification**: Deletes are only allowed if `request.auth.uid == resource.data.userId`
3. **Authentication required**: All operations require `request.auth != null`

## How to Update

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your GreenView project
3. Click "Firestore Database" in the left sidebar
4. Click the "Rules" tab at the top
5. Replace the rules with the ones above
6. Click "Publish" to apply the changes

## Testing After Update

After updating the rules:
1. Try deleting a plant from your EcoDex
2. The deletion should now work successfully
3. You should see a success toast message
4. The plant should disappear from your collection
5. Your points should be deducted accordingly
