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

## Deploying (free: MongoDB Atlas + Render)

One service runs everything: in production the Express server also serves the built website, so there is a single address and cookies stay same-origin.

1. **Database:** create a free cluster at MongoDB Atlas, add a database user, allow network access from anywhere (`0.0.0.0/0`), and copy the connection string (`mongodb+srv://…/skillswap`).
2. **Code:** push this repo to a new GitHub repository.
3. **Host:** on Render choose *New → Blueprint*, pick the repo (it reads `render.yaml`), then set:
   - `MONGO_URI`: the Atlas string from step 1
   - `CLIENT_ORIGIN`: the service's public address (for example `https://skillswap.onrender.com`)
4. Deploy. On start the app loads the 115 skills automatically (`npm run seed:prod`). Demo users and demo bots are off in production.

Notes: the free Render plan sleeps after 15 minutes idle, so the first visit afterwards takes about 30 seconds. `JWT_SECRET` is generated for you; never commit a real `.env`.

### Hosting under a path (theja.win/projects/skillswap)

Set `BASE_PATH=/projects/skillswap` (server) and `VITE_BASE_PATH=/projects/skillswap/` (used when building the website); `render.yaml` already does. Then in Cloudflare create a Worker with a route `theja.win/projects/skillswap*` that forwards to the Render address:

```js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = "YOUR-SERVICE.onrender.com";
    return fetch(new Request(url, request));
  },
};
```

The login cookie is limited to that path, so it never reaches the rest of the domain.
