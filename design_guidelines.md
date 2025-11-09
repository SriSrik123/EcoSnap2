# EcoSnap Design Guidelines

## Design Approach

**Reference-Based Design** drawing from Instagram (feed UX), Google Maps (geolocation interface), and Strava (gamification/leaderboards) with a strong environmental identity.

**Core Principle**: Create visual distinction between pollution (gray) and plant (green) content throughout the entire application while maintaining cohesive modern aesthetics.

---

## Typography System

**Font Family**: 
- Primary: Inter or DM Sans via Google Fonts CDN
- Monospace: JetBrains Mono for coordinates/technical data

**Hierarchy**:
- Hero/Page Titles: 3xl to 5xl, font-weight 700
- Section Headers: 2xl, font-weight 600
- Card Titles: lg to xl, font-weight 600
- Body Text: base, font-weight 400
- Captions/Meta: sm to xs, font-weight 500
- Buttons: base, font-weight 600, uppercase tracking

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 consistently throughout
- Component padding: p-4 to p-6
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6
- Icon margins: m-2 to m-4

**Desktop Layout**: 
- Sidebar: Fixed left, w-64, frosted glass effect with backdrop-blur
- Main content: ml-64, max-w-7xl centered
- Map views: Full viewport minus sidebar

**Mobile Layout**:
- Sidebar: Slide-out drawer from left, full-height overlay
- Bottom tab bar: Alternative navigation for critical actions (Home, Map, Report)
- Full-width cards with horizontal scroll for collections

---

## Color System Architecture

**Dual Theme Structure**:

**Light Mode**:
- Background: slate-50 to white
- Surface: white with subtle slate-100 borders
- Text: slate-900 primary, slate-600 secondary

**Dark Mode**:
- Background: slate-950 to slate-900
- Surface: slate-800 with slate-700 borders
- Text: slate-50 primary, slate-300 secondary

**Pollution Palette (Gray)**:
- Cards: slate-100/slate-800 backgrounds
- Borders: slate-300/slate-600 (2px)
- Accents: slate-500/slate-400
- Severity indicators: slate-400 to slate-700 gradient
- Pins: Circular gray markers, darker for higher severity

**Plant Palette (Green)**:
- Cards: emerald-50/emerald-950 backgrounds
- Borders: emerald-300/emerald-600 (2px)
- Accents: emerald-500/emerald-400
- Rarity indicators: emerald-300 (common) to emerald-700 (mythic)
- Pins: Circular green markers, vibrant for rare species

**System Colors**:
- Success/Validate: green-500
- Error/Invalidate: red-500
- Warning/Alerts: amber-500
- Info: blue-500

---

## Component Library

### Navigation Sidebar
- Frosted glass: backdrop-blur-xl, bg-white/80 (light) or bg-slate-900/80 (dark)
- Width: w-64 desktop, full overlay mobile
- Icons: 2xl rounded with 6-unit padding, hover scale-105 transition
- Active state: Colored background matching section (green for plants, gray for pollution-focused)
- Tabs: Home, Map, Report (camera icon), EcoDex, Leaderboard, Notifications, Profile, Settings

### Post/Report Cards
**Pollution Cards**:
- Background: slate-100/800 with 2xl rounded corners
- Border: 2px slate-300/600
- Image: aspect-video, rounded-t-2xl, object-cover
- Metadata section: p-6 below image
- Trust score badge: Top-right overlay, slate-700 background
- Severity slider visualization: Gray gradient bar

**Plant Cards**:
- Background: emerald-50/950 with 2xl rounded corners
- Border: 2px emerald-300/600
- Image: aspect-video, rounded-t-2xl, object-cover
- Species badge: Top-left overlay with scientific name
- Rarity badge: Top-right, color-coded by rarity level
- Native/invasive indicator: Bottom metadata row

**Card Content Structure**:
1. Image (top, full-width)
2. User info row (avatar, username, timestamp) - px-6 pt-4
3. Title/classification - px-6 pt-2
4. Description/AI analysis - px-6 pt-2 text-sm
5. Location row (pin icon, coordinates) - px-6 pt-2
6. Actions row (like, comment, verify) - px-6 py-4 border-t

### Upload/Report Modal
- Large modal: max-w-4xl on desktop, full-screen on mobile
- Three-step visual progression:
  1. Image capture/upload zone: Dashed border, centered icon, h-96
  2. Classification & severity: Toggle pills (pollution/plant) + range slider
  3. Location picker: Embedded Google Map with draggable pin
- AI analysis section: Auto-populated fields with edit capability
- Submit button: Full-width, green for plants, gray for pollution

### Map Interface
**Public Map Page**:
- Full-screen map container minus sidebar
- Floating filter panel: Top-right, frosted glass, rounded-2xl
- Pin clusters: Show count badge, expand on click
- Pin modals: 
  - Preview card slides up from bottom (mobile) or popover (desktop)
  - Image preview, user info, trust score visualization
  - Validate/Invalidate buttons with icon + text
  - Max-w-sm, rounded-2xl, shadow-2xl

**Pin Styling**:
- Pollution: Gray circular markers, size scales with severity
- Plants: Green leaf-shaped markers, intensity scales with rarity
- Verified: Gold ring border
- Low trust: Dashed border, semi-transparent

### FYP Feed
**Instagram-Style Layout**:
- Single column: max-w-2xl centered
- Infinite scroll with skeleton loaders
- Environmental alerts banner: Top, full-width, amber-100/900, rounded-2xl, p-6
- Post spacing: space-y-6
- Like button: Heart icon, transition to filled red on click
- Comment input: Sticky bottom on mobile, inline on desktop

### EcoDex (Plant Collection)
- Masonry grid layout: 2-3 columns desktop, 1-2 mobile
- Plant cards: Square aspect ratio, hover reveals details
- Rarity filter tabs: Horizontal scroll, pill-shaped
- Achievement badges: Overlay on cards for milestones
- Empty state: Centered illustration with CTA to start documenting

### Leaderboard
- Tab navigation: Global, Regional, Friends
- List items: Rank badge (1st gold, 2nd silver, 3rd bronze), avatar, username, points
- Current user: Highlighted row with subtle green/gray background
- Podium visualization for top 3: Stacked cards with varying heights
- Real-time update pulse: Subtle glow animation on score change

### Notifications
- Timeline layout: Vertical line connecting items
- Notification types:
  - Verification request: Gray with map pin icon
  - Points earned: Green with trophy icon
  - Badge unlocked: Gold with star icon
- Unread indicator: Blue dot, count badge

### Profile Page
- Hero section: Cover image slot, avatar overlay
- Stats row: Posts, Points, Badges in pill cards
- Theme toggle: Sun/moon icon switch, smooth transition
- Content tabs: Posts, Plants, Verifications

---

## Microinteractions & Animations

**Framer Motion Patterns**:
- Sidebar slide: Transform-x with spring physics
- Card hover: Subtle scale-102 and shadow increase
- Pin drop: Drop animation with bounce
- Badge unlock: Scale-up with confetti particle effect
- Verification actions: Pulse animation on trust score update
- Like button: Heart fill with scale bounce

**Transitions**:
- Theme switch: 300ms color transitions on all elements
- Tab changes: Fade + slide content
- Modal open: Scale from 0.95 to 1 with opacity

---

## Accessibility

- Minimum contrast ratio: 4.5:1 for all text
- Focus states: 2px ring offset for keyboard navigation
- Alt text: Required for all uploaded images
- ARIA labels: All icon-only buttons
- Screen reader announcements: Real-time updates and verification results
- Touch targets: Minimum 44px for mobile

---

## Images

**Hero Section**: Not applicable - this is a feed-based app, no traditional landing hero

**Image Usage Throughout App**:
1. **Feed Posts**: User-uploaded photos of plants/pollution (aspect-video, cover)
2. **Map Pin Previews**: Thumbnail versions in modals (aspect-square)
3. **Profile Avatars**: Circular, 40px to 64px depending on context
4. **Empty States**: Illustrations for empty EcoDex, no notifications (centered, max-w-sm)
5. **Alert Banners**: Optional icon graphics for fire/AQI warnings

**Image Treatment**:
- Uploaded images: Always rounded-2xl, object-cover
- Overlay buttons on images: backdrop-blur-md background, no additional hover effects
- Loading states: Skeleton with gradient animation
- Failed uploads: Gray placeholder with retry icon

---

## Form Elements

**Input Fields**:
- Height: h-12
- Padding: px-4
- Border: 2px, rounded-xl
- Focus: Ring-2 with theme color

**Severity Slider**:
- Pollution: Gray track and thumb
- Plants: Green track and thumb
- Range: 0-100, visible value display
- Touch-friendly thumb size: w-6 h-6

**Classification Toggle**:
- Pill-shaped buttons, rounded-full
- Active: Filled background (gray/green)
- Inactive: Border-only, transparent

**Camera/Upload Button**:
- Large centered zone in upload modal
- Dashed border, rounded-2xl
- Icon: Camera 3xl
- Text: "Take Photo or Upload Image"

---

This design system creates a cohesive, accessible, and visually engaging experience that clearly differentiates pollution and plant content while maintaining modern web standards and gamification appeal.