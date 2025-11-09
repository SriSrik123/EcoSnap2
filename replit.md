# EcoSnap - Environmental Reporting Platform

## Overview

EcoSnap is a gamified Progressive Web App (PWA) for reporting environmental incidents (pollution) and documenting plant discoveries. It leverages AI-powered image analysis, real-time collaborative verification, and a point-based reward system to foster environmental stewardship. The platform visually distinguishes between pollution reports (gray palettes) and plant discoveries (green palettes) and aims to engage the community in data collection and environmental action. Its business vision is to drive environmental awareness and conservation through an interactive and rewarding user experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with React 18+ and TypeScript, using Vite. It employs Wouter for routing and TanStack Query for server state management. UI components are developed with Radix UI primitives and shadcn/ui, styled using Tailwind CSS with custom design tokens and a theme system supporting light/dark modes. The design is inspired by Instagram, Google Maps, and Strava, featuring responsive layouts and distinct visual themes for pollution and plant content. State management primarily uses React Context API for themes and TanStack Query for data.

### Backend Architecture

The backend uses Express.js with TypeScript and Node.js (ESM), following a RESTful API design. It includes a WebSocket server for real-time features. Core API routes cover authentication, reports, verifications, likes, leaderboard, and user management. Image uploads are handled client-side via Firebase Storage SDK.

### Data Storage Solutions

**Database:** The application uses Firebase Firestore exclusively for all data storage:
- **Firestore (Firebase)**: NoSQL database for all application data (users, reports, verifications, likes, userPlants, notifications, friends, comments)
- Uses Firebase Admin SDK on the backend for server-side operations
- Automatic Timestamp → Date conversion helper ensures consistent date handling across the application
- The schema supports dual classification for reports, pollution severity, plant species/rarity, trust scoring, geolocation, and AI confidence scores

**Object Storage:** Firebase Storage handles all image uploads:
- Client-side uploads using Firebase Storage SDK
- No server-side presigned URLs needed
- Direct integration with Firebase Authentication for secure access

**Architecture Decision:** This app is optimized for local development with a clean, Firebase-only stack. No PostgreSQL, Drizzle ORM, or Replit-specific services are used.

### Authentication and Authorization

**Firebase Authentication:** The app uses Firebase Auth exclusively:
- Google Sign-In and email/password authentication
- Backend API requests verified using Firebase ID tokens with Firebase Admin SDK
- Profile completion flow guides new users
- Frontend authentication enforced via Firebase Auth
- No session middleware required - stateless token-based authentication

### UI/UX Decisions & Features

- **Thematic Design:** Pollution reports use gray palettes, and plant discoveries use green palettes throughout the UI.
- **Interactive Map:** Features real-time report pins with geolocation, filtering (All, Plants, Pollution), automatic map framing, and clickable pins to view full post details. Includes a current location button.
- **AI-Powered Analysis:** Enhanced plant detection with detailed botanical analysis including family, native region, habitat, and scientific names, driven by an 8-point comprehensive AI prompt.
- **Gamification:** A point-based reward system tied to report rarity, including "Exotic" and "Mythic" tiers.
- **Leaderboard & Friends System:** Real-time global and friends-only leaderboards, and a comprehensive friend management system.
- **Sustainability News:** Integration of XAI (Grok-3) for a live, personalized sustainability news feed on the Home page.
- **Comment System:** Full functionality for adding and viewing comments on posts, with real-time updates.
- **About Page:** A dedicated page with team profiles, mission statement, and interactive data visualizations on environmental research (CO2 emissions, data center consumption, industrial emissions).
- **Visual Refinements:** Refined color schemes, muted badge colors, consistent card designs across pages (EcoDex, Profile), and directional slide animations for content transitions.
- **Responsive Layouts:** Designed for various screen sizes, including grid layouts for team cards and plant cards.
- **Admin Utilities:** Development page (`/admin`) for creating fake test users to populate the leaderboard and friends system.

## External Dependencies

**AI/ML Services:**
- Google Gemini AI (`@google/genai`) for image classification, pollution severity, plant identification, rarity classification, and confidence scoring.

**Cloud Services:**
- Firebase (Firestore + Firebase Auth + Firebase Storage) for all backend services
- Firebase Admin SDK for server-side operations

**Maps & Geolocation:**
- Google Maps integration (`@vis.gl/react-google-maps`) for interactive maps and custom markers
- Browser Geolocation API for GPS coordinates

**File Upload:**
- Uppy for image uploads, including camera capture and previews
- Firebase Storage SDK for client-side image uploads

**Real-time Communication:**
- `ws` library for WebSocket server implementation

**Authentication:**
- Firebase Authentication (Google Sign-In + email/password)

**Development Tools:**
- Vite plugins.

**Font & Typography:**
- Google Fonts CDN (Inter/DM Sans, JetBrains Mono, Architects Daughter, Fira Code, Geist Mono).