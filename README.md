# SkillSwap

A peer-to-peer skill exchange. List what you can teach and what you want to learn, get matched with
people whose skills fit yours, then chat, schedule a video session and rate each other. No fees, just a
fair swap.

**Live demo:** https://theja.win/projects/skillswap/ (the first visit after a quiet spell can take about
50 seconds while the free server wakes up)

**Stack:** MongoDB · Express 5 · React 19 (Vite) · TypeScript · Tailwind CSS 4

```
server/   REST API (TypeScript, Express, Mongoose) + 49 tests
web/      React single-page app
```

## How it works
1. **Add skills.** Pick the skills you can teach and the ones you want to learn from a categorized list.
2. **Get ranked suggestions.** Each other person is scored: a skill they teach that you want counts double,
   a skill you teach that they want counts once, and a two-way fit adds a bonus of 10. The best fits come first,
   and the exact skills each side could trade are shown.
3. **Like or pass.** A mutual like creates a match. Contact details stay hidden until then.
4. **Talk and meet.** Chat with matches, propose a session time, add a Google Meet, Zoom or any https link, and
   join with one click. After a session both people can leave a review.

## Features
- Register and log in with an httpOnly session cookie and bcrypt-hashed passwords
- Profile with a categorized skill picker: skills you teach, skills you want to learn
- One-window landing page with an interactive preview, and a three-screen About page with an FAQ and a "ask your own question" box
- Dashboard: matches, unread messages, upcoming sessions, profile progress and suggestions
- Explore: public directory with search, category filters and paging; connect with anyone you like
- Discover: people ranked by mutual fit; swipe with buttons, arrow keys or drag; bring back people you passed
- Matches page with contact details shown only after a match
- Chat between matched people (live-updating, unread badges, read receipts)
- Sessions: propose a time, accept or decline, mark done; both sides can then leave a review
- Ratings and reviews on public profiles
- Light and dark themes; designed for phones as well as desktops

## Security
- Passwords are hashed with bcrypt; the session is an httpOnly, `sameSite` cookie (`secure` in production)
- Every input is validated with zod; auth and write routes are rate limited
- Security headers via helmet, and a CORS allow-list
- Contact details are only returned to matched users
- Bad requests get a 4xx, never a 500: malformed JSON, oversized bodies and invalid ids are all handled
- Per-person rate limits on messages, swipes and session changes; at most 10 open sessions per conversation
- Login takes the same time and gives the same message whether or not the email exists
- API responses are sent `no-store`; `/api/health` reports the database; the server shuts down gracefully

## Project layout
```
server/src/  config, models, controllers, routes, middleware, services, scripts (seed), tests
web/src/     pages, components, auth, lib (API client)
LEARNING.md  a guided tour of how the code works, for learning
```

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
