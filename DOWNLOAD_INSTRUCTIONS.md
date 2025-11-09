# EcoSnap - Local Setup Instructions

Thank you for downloading EcoSnap! This archive contains the complete source code for your environmental reporting application.

## 📦 What's Included

- Complete frontend (React + TypeScript + Vite)
- Complete backend (Express.js + TypeScript)
- Dual database support (PostgreSQL + Firestore)
- Firebase Authentication integration
- Google Maps integration
- AI-powered image analysis (Gemini)
- All documentation and setup guides

## 🚀 Quick Start

### 1. Extract the Archive

```bash
# Extract the tar.gz file
tar -xzf ecosnap-project.tar.gz
cd ecosnap-project

# Or if you have a zip file
unzip ecosnap-project.zip
cd ecosnap-project
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory. **See `ENV_SETUP.md`** for the complete template with all your secrets.

**Quick template:**
```env
NODE_ENV=development

# Firebase (see ENV_SETUP.md for your actual values)
VITE_FIREBASE_API_KEY=your_key_here
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
FIREBASE_ADMIN_CREDENTIALS=your_base64_credentials

# AI Services
GEMINI_API_KEY=your_gemini_key
XAI_API_KEY=your_xai_key

# Google Maps
VITE_GOOGLE_MAPS_API_KEY=your_maps_key

# For local development, comment out DATABASE_URL to use Firestore
# DATABASE_URL=postgresql://...
```

### 4. Configure Firebase

Follow the complete setup guide in **`LOCAL_SETUP.md`** which includes:
- Firebase Authentication setup
- Firestore database setup
- Firebase Storage setup (for image uploads)
- Security rules configuration

### 5. Verify Your .env File

Make sure your `.env` file is in the **root directory** of the project (same level as `package.json`), not inside any subfolder.

Your directory structure should look like:
```
EcoSnap/
├── .env                  ← Your environment file HERE
├── package.json
├── server/
├── client/
└── ...
```

**Check your .env file has actual values** (not placeholders):
```bash
# Quick check - should show your actual API key
cat .env | grep GEMINI_API_KEY
```

### 6. Run the Application

```bash
npm run dev
```

The app will start on `http://localhost:5000`

## 📚 Documentation Files

- **`LOCAL_SETUP.md`** - Complete step-by-step setup guide for local development
- **`ENV_SETUP.md`** - Full `.env` file template with all secrets
- **`FIREBASE_SETUP.md`** - Firebase Admin credentials setup
- **`replit.md`** - Complete project architecture and technical documentation

## 🔧 Key Features

### Dual Database Support
- **PostgreSQL**: Production database (requires DATABASE_URL)
- **Firestore**: Local development database (automatic fallback)

### Dual Storage Support
- **Replit Object Storage**: Production (only works on Replit)
- **Firebase Storage**: Local development (requires Firebase setup)

### Authentication
- Firebase Authentication (Google + Email/Password)
- Automatic token verification on backend

## ⚙️ Configuration Notes

### Using Firestore Only (Recommended for Local)
1. Comment out `DATABASE_URL` in `.env`
2. The app automatically uses Firestore
3. No PostgreSQL installation needed!

### Using PostgreSQL
1. Set `DATABASE_URL` in `.env`
2. Run `npm run db:push` to sync schema
3. App automatically uses PostgreSQL

### Image Uploads
- **On Replit**: Uses Replit Object Storage (automatic)
- **Locally**: Uses Firebase Storage (requires setup in Firebase Console)
- See `LOCAL_SETUP.md` for Firebase Storage configuration

## 🐛 Troubleshooting

### "Firebase Admin requires credentials"
- Make sure `FIREBASE_ADMIN_CREDENTIALS` is set in `.env`
- Follow `FIREBASE_SETUP.md` for credential generation

### "Object storage error"
- Comment out object storage env vars for local development
- The app will use Firebase Storage instead

### "PostgreSQL connection failed"
- Comment out `DATABASE_URL` to use Firestore instead
- Or fix your PostgreSQL connection string

### Environment variables not loading
- Make sure `.env` file is in the root directory
- Check that variable names match exactly
- Restart the dev server after changes

## 📝 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run db:push      # Sync database schema (PostgreSQL only)
```

## 🔐 Security Reminders

- **Never commit `.env` file** - Already in `.gitignore`
- **Keep API keys private** - Never share them publicly
- **Rotate credentials regularly** - Especially for production

## 🌱 What's Next?

1. Set up Firebase (Authentication, Firestore, Storage)
2. Add your API keys to `.env`
3. Run `npm run dev` and start developing!
4. Test the authentication flow
5. Create some test reports
6. Explore the features!

## 📞 Support

For questions or issues:
- Check the documentation files in this project
- Review `LOCAL_SETUP.md` for detailed setup steps
- Ensure all environment variables are correctly set

Happy coding! 🚀
