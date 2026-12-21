# SkillSwap

A peer-to-peer skill exchange app. List what you can teach and what you want to learn, swipe through
people who fit, and match to trade skills.

**Stack:** MongoDB, Express, React (Vite), Node.js, Tailwind CSS.

## Features
- Register / login (JWT in an httpOnly cookie, bcrypt password hashing)
- Profile with skills you teach and skills you want to learn
- Swipe to find partners; a mutual right-swipe is a match
- Matches list, notifications, public profile pages (`/u/<username>`)

## Setup
Requirements: Node.js 20+ and a running MongoDB.

```bash
# backend
cd backend
cp .env.example .env      # then edit SECRET_KEY
npm install
npm run seed              # 115 skills + 24 demo users (password: Demo@1234)
npm run dev               # http://localhost:3000

# frontend (second terminal)
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Configuration (`backend/.env`)
| Variable | Purpose |
|---|---|
| `PORT` | API port (default 3000) |
| `FRONTEND_URL` | Allowed CORS origin prefix, e.g. `http://localhost` |
| `SECRET_KEY` | JWT signing secret |
| `MONGO_URI` | MongoDB connection string (defaults to local) |
| `ENABLE_ADMIN` | Set `true` to mount the `/admin` test routes (dev only) |
