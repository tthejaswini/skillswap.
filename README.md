# SkillSwap

A peer-to-peer skill exchange. List what you can teach and what you want to learn, swipe through
people whose skills fit yours, and match to trade skills.

**Stack:** MongoDB · Express 5 · React 19 (Vite) · TypeScript · Tailwind CSS 4

```
server/   REST API (TypeScript, Express, Mongoose) + tests
web/      React single-page app
```

## Features
- Register / login with an httpOnly session cookie and bcrypt-hashed passwords
- Profile with a categorized skill picker: skills you teach, skills you want to learn
- Landing page with live stats, category browser and featured people
- Dashboard: matches, unread messages, upcoming sessions, profile progress, suggestions
- Explore: public directory with search and category filters; connect with anyone you like
- Discover: people ranked by mutual fit, with the exact skills each side could trade
- Swipe (buttons, arrow keys or drag); a mutual like is a match
- Matches page with contact details, shown only after a match
- Chat between matched people (live-updating, unread badges, read receipts)
- Sessions: propose a time, accept or decline, mark done; both sides can then leave a review
- Ratings and reviews on public profiles
- Video calls: add a Google Meet, Zoom or any https link to a session and join with one click
- Light and dark themes, responsive layout

## Run locally
Requirements: Node.js 20+ and a running MongoDB.

```bash
# 1. API  (http://localhost:4000)
cd server
cp .env.example .env        # set JWT_SECRET to a long random string
npm install
npm run seed                # 115 skills + 24 demo users
npm run dev

# 2. Web app  (http://localhost:5173), in a second terminal
cd web
npm install
npm run dev
```

**Try it solo:** in development the 24 demo people act like real users. Like one in Discover and you match instantly, they reply in chat, and they accept session proposals. Set `DEMO_BOTS=false` in `server/.env` to turn this off (it is always off in production).

Demo accounts: `aarav_n@skillswap.demo`, `diya_s@skillswap.demo`, ... all with password `Demo@1234`.

## Tests
```bash
cd server && npm test       # matching algorithm + API (needs MongoDB running)
```

## API overview (`/api`)
| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register`, `/auth/login`, `/auth/logout` | session |
| GET | `/auth/me` | current user |
| GET | `/skills?q=&category=` | skill catalogue |
| GET | `/people?q=&category=` | public directory (adds fit and status when logged in) |
| GET | `/stats` | public counts for the landing page |
| PATCH | `/users/me` | update name, bio, teach, learn |
| GET | `/users/:username` | public profile |
| GET | `/discover` | ranked candidates |
| POST | `/swipes` | `{ targetId, direction: "like" \| "pass" }` |
| GET | `/matches` | your matches, with unread counts and last message |
| GET, POST | `/matches/:id/messages` | read (marks as read) / send chat messages |
| POST | `/matches/:id/sessions` | propose a session |
| GET | `/sessions` | your sessions |
| PUT | `/sessions/:id/meeting` | `{ meetingUrl }` add or change the video call link |
| PATCH | `/sessions/:id` | `{ action: "accept" \| "decline" \| "cancel" \| "complete" }` |
| POST | `/sessions/:id/review` | `{ rating: 1-5, comment }` after completion |
| GET | `/summary` | unread messages and sessions awaiting your reply |

## Social sign-in (Google / GitHub)

The login and register pages offer "Continue with Google" and "Continue with GitHub". They work once you create an OAuth app with each provider and put its keys in `server/.env` (see `.env.example`):

- **Google**: Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web application). Authorized redirect URI: `http://localhost:5173/api/auth/google/callback`.
- **GitHub**: Settings → Developer settings → OAuth Apps → New. Authorization callback URL: `http://localhost:5173/api/auth/github/callback`.

Restart the API after editing `.env`. Without keys, the buttons just show a friendly "not set up yet" message and email/password still works. People who sign in with a provider are matched to an existing account by verified email, or get a new one.
