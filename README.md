# AquaGrid — Jabalpur Water Security & Resource Management

**AquaGrid** is a full-stack civic water intelligence and conservation platform built for **Jabalpur (Madhya Pradesh)** to help citizens and municipal teams monitor ward-level water supply, report pipeline leakages with GPS coordinates, track household consumption, plan rooftop rainwater harvesting, and manage emergency water distribution.

---

## Key Features

- **Splash & Civic Entry Screen**: Deep ocean Jabalpur waterfall backdrop with AquaGrid droplet branding, live network readiness status, bilingual toggle (**English / हिन्दी**), and direct entry shortcuts.
- **City Water Supply Dashboard**: Real-time availability index, household daily consumption vs. the **135 LPCD** urban benchmark, active disruption alerts, and Jabalpur water infrastructure snapshots.
- **Interactive Supply Map (Google Maps)**: Live ward-wise supply status (*Available*, *Low Supply*, *Interrupted*) across Jabalpur zones (*Shakti Nagar/Badanpur, Gorakhpur, Civil Lines, Napier Town, Madan Mahal, Adhartal, Vijay Nagar, Gwarighat*) plus an emergency tanker dispatch simulator.
- **Water Usage Analytics**: Daily, weekly, and monthly consumption trends (Recharts), year-over-year comparison, and an interactive household usage calculator synced with Firebase Firestore.
- **Pipeline Leakage Reporting**: GPS-tagged complaint submission with photo upload, interactive map pin picker, live complaint tracking queue, and municipal crew dispatch workflow.
- **AI Water Conservation Assistant**: Personalized household conservation tips powered by the Gemini API (`/api/conservation-ai`), plus interactive water-saving challenges and conservation points.
- **Rainwater Harvesting Planner**: Jabalpur monsoon catchment calculator (1,350 mm/yr average) estimating annual harvest potential, setup cost, savings, payback period, and monthly yield charts.
- **Water Quality Monitoring & Smart Alerts**: BIS 10500 potable water telemetry (`pH`, `TDS`, turbidity, chlorine) and ward-targeted shortage/maintenance advisories.
- **Community Leaderboard & Admin Console**: Citizen conservation rankings, unlocked badges, awareness briefings, and an Admin Command Center for resolving leaks and reviewing ward demand.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons
- **Maps**: `@vis.gl/react-google-maps` (Google Maps JavaScript API)
- **Backend**: Node.js, Express (`server.ts`), Vite middleware
- **Database & Auth**: Firebase Authentication (Google Sign-In) & Cloud Firestore
- **AI Integration**: `@google/genai` (server-side proxy route `/api/conservation-ai`)

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your keys:
```bash
cp .env.example .env
```

Required variables in `.env`:
- `GEMINI_API_KEY`: Your Gemini API key for `/api/conservation-ai`
- `VITE_GOOGLE_MAPS_API_KEY`: Your Google Maps JavaScript API key
- `APP_URL`: Application URL (e.g. `http://localhost:3000`)

### 3. Firebase Configuration
Update `firebase-applet-config.json` with your Firebase web app config and deploy `firestore.rules` to your Firestore database if using your own Firebase project.

### 4. Run the Application
```bash
# Start full-stack dev server (Express + Vite on port 3000)
npm run dev
```

### 5. Build for Production
```bash
npm run build
NODE_ENV=production npm start
```

---

## Project Structure

```text
├── index.html                  # HTML entry point & theme metadata
├── server.ts                   # Express server + Gemini API proxy + Vite dev server
├── firestore.rules             # Firestore security rules
├── firebase-blueprint.json     # Firestore data model blueprint
├── public/assets/aistudio/     # AquaGrid droplet emblem asset
└── src/
    ├── App.tsx                 # Main workspace shell, auth, Firestore sync & routing
    ├── firebase.ts             # Firebase app, auth & Firestore initialization
    ├── assets/                 # Bundled Jabalpur water infrastructure images
    ├── components/             # Modular feature views & map components
    ├── data/aquagridData.ts    # Jabalpur ward schedules, telemetry & bilingual strings
    └── types/aquagrid.ts       # TypeScript domain interfaces
```
