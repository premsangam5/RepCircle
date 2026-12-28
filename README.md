# RepCircle – AI Fitness Companion

RepCircle is an AI-powered fitness companion designed to help beginners build consistent workout habits through daily missions, progress tracking, friendly competition, and AI-generated fitness guidance.

## Live Demo

**App:** https://rep-circle-gules.vercel.app/

**Backend:** https://repcircle-api.onrender.com

**Source Code:** https://github.com/premsangam5/RepCircle

## Features

- **Dashboard:** View fitness progress, XP, coins, streaks, and daily missions.
- **Workout Missions:** Follow beginner-friendly workout activities.
- **Progress Tracking:** Earn XP and rewards by completing activities.
- **Competition:** Explore leaderboard and squad features.
- **Rewards:** Unlock achievements and rewards.
- **AI Fitness Companion:** Ask questions about beginner workouts, exercise techniques, recovery, and consistency.
- **Responsive UI:** Mobile-first interface with a dark theme and lime accents.

## Technology Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- Google Gemini API

**Deployment**
- Vercel (Frontend)
- Render (Backend)

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/premsangam5/RepCircle.git
cd RepCircle
```

### 2. Install frontend dependencies

```bash
npm install
```

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000
```

### 3. Start the backend

Open another terminal:

```bash
cd server
npm install
```

Create `server/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm start
```

### 4. Start the frontend

In the project root:

```bash
npm run dev
```

Open the local URL shown by Vite, usually:

`http://localhost:5173`

## Environment Variables

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API URL used by the frontend |
| `GEMINI_API_KEY` | Google Gemini API key (backend only) |
| `FRONTEND_URL` | Allowed frontend origin for CORS |

**Security:** Never commit `.env` files or expose API keys in frontend code or GitHub.

## Project Purpose

RepCircle aims to make fitness more approachable for beginners by combining habit-building, gamification, community features, and AI-powered assistance in one application.

## Developer

**Prem Sangam**  
B.Tech – Electronics and Communication Engineering  
GitHub: https://github.com/premsangam5
