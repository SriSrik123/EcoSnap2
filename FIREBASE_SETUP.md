# Firebase Admin Credentials Setup

EcoSnap uses Firebase exclusively for all backend services:
- Firebase Authentication for user login (Google + email/password)
- Firestore for all database storage
- Firebase Storage for image uploads
- Firebase Admin SDK for server-side token verification

## Getting Firebase Admin Credentials

The backend requires Firebase Admin SDK credentials to verify user authentication tokens and access Firestore.

### Step 1: Generate Service Account JSON

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the gear icon → **Project Settings**
4. Navigate to **Service Accounts** tab
5. Click **Generate New Private Key**
6. **Save the downloaded JSON file securely**

### Step 2: Convert to Base64

The `FIREBASE_ADMIN_CREDENTIALS` environment variable must be the base64-encoded version of your service account JSON.

**On Mac/Linux:**
```bash
base64 -i path/to/your-service-account.json | tr -d '\n'
```

**On Windows (PowerShell):**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("path\to\your-service-account.json"))
```

### Step 3: Add to Environment Variables

Copy the base64 output and add it to your `.env` file:

```env
FIREBASE_ADMIN_CREDENTIALS=your_base64_encoded_service_account_json_here
```

### Verification

After setting up and starting the development server, you should see:
```
✓ Firebase Admin: Using explicit service account credentials
✓ Firebase Admin: Verified - authentication service is functional
```

If you see an error, check:
1. The base64 string is correctly copied (no line breaks or spaces)
2. The service account JSON is from the correct Firebase project
3. The Firebase project ID matches your other Firebase configuration

## Security Notes

- **Never** commit service account JSON files to git
- **Never** commit `.env` files containing credentials
- Keep your service account credentials secure
- The `.gitignore` file already excludes these files
- Rotate credentials periodically for production use

## Complete Setup Guide

For full local development setup instructions, see [LOCAL_SETUP.md](./LOCAL_SETUP.md).
