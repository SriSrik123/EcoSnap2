# EcoSnap - Deployment Guide

## Architecture

EcoSnap is optimized for **local development using Firebase exclusively**. The application uses:
- Firebase Authentication (Google + email/password)
- Firestore for all database storage
- Firebase Storage for image uploads
- Firebase Admin SDK for server-side operations

## Local Development Setup

For complete local development instructions, see [LOCAL_SETUP.md](./LOCAL_SETUP.md).

## Production Deployment

EcoSnap can be deployed to any Node.js hosting platform that supports:
- Node.js 18+
- Environment variables for configuration
- WebSocket support (for real-time features)

### Environment Variables Required

See `.env.example` for all required environment variables.

**Critical variables:**
- `FIREBASE_ADMIN_CREDENTIALS` - Base64-encoded Firebase service account JSON
- `VITE_FIREBASE_*` - Firebase configuration for frontend
- `GEMINI_API_KEY` - For AI image analysis
- `VITE_GOOGLE_MAPS_API_KEY` - For map functionality

### Build and Run

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start the production server
npm start
```

### Firebase Configuration for Production

1. Create a production Firebase project
2. Set up Authentication, Firestore, and Storage with production security rules
3. Generate a new service account key for production
4. Base64-encode the service account JSON and set as `FIREBASE_ADMIN_CREDENTIALS`

### Security Considerations

- Use Firebase Security Rules to protect production data
- Rotate service account credentials regularly
- Use environment-specific Firebase projects (dev vs production)
- Enable Firebase App Check for additional security
- Review and restrict API key permissions in Google Cloud Console

## Firebase-Only Architecture

This application does **not** use:
- PostgreSQL or any SQL database
- Replit-specific services
- Server-side session management (uses stateless Firebase tokens)

All data storage and authentication is handled exclusively through Firebase services.
