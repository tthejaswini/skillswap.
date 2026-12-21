# Learning SkillSwap

A guide to understanding this project, written for someone who built it with help and now wants to understand every part. Read it top to bottom once, then keep it as a reference.

## 1. The big picture

SkillSwap has **three programs** that talk to each other:

```
 Browser (what people see)        Server (the brain)            Database (the memory)
 ┌───────────────────────┐  HTTP  ┌──────────────────┐  query  ┌────────────────┐
 │ React app  (web/)     │ ─────► │ Express API      │ ──────► │ MongoDB        │
 │ pages, buttons, forms │ ◄───── │ (server/)        │ ◄────── │ users, matches │
 └───────────────────────┘  JSON  └──────────────────┘         └────────────────┘
```

- **Frontend (`web/`)**: the screens. Built with React. It never stores anything permanently.
- **Backend (`server/`)**: the rules. It checks who you are, decides what you may see, and reads or writes data.
- **Database (MongoDB)**: where users, skills, matches, messages and sessions live.

Everything the frontend wants (like "show my matches") is an **HTTP request** to the backend, which answers with **JSON** (plain data). The frontend turns that data into screens.

## 2. What happens when you click "Connect" (follow one action end to end)

1. You click **Connect** on a person's card (`web/src/components/PersonCard.tsx`).
2. The page calls `api.swipe(id, 'like')` (`web/src/lib/api.ts`), which sends `POST /api/swipes`.
3. In development, Vite forwards anything starting with `/api` to the server on port 4000 (`web/vite.config.ts`). This is called a **proxy**. It keeps the browser and API on one origin, so cookies just work.
4. The server's router (`server/src/routes/index.ts`) sends the request to `swipe()` in `controllers/swipes.ts`.
5. Before that, `middleware/auth.ts` read your login **cookie**, checked it, and set `req.userId`. No valid cookie means a 401 error.
6. `swipe()` validates the body with **zod**, saves a `Swipe` document, then checks whether the other person already liked you. If so it creates a `Match`.
7. It replies with `{ matched: true }`. The page shows "It's a match!".

Once you can follow this path, you can follow any feature.

## 3. Folder map

| Path | What lives there |
|---|---|
| `server/src/models/` | Shapes of the data (Mongoose schemas): `user`, `skill`, `swipe`, `match`, `message`, `session`, `review`, `question` |
| `server/src/controllers/` | One file per feature; each function handles one API request |
| `server/src/routes/index.ts` | The list of all API URLs and which function answers each |
| `server/src/middleware/` | Code that runs before controllers: login check (`auth.ts`) and error formatting (`error.ts`) |
| `server/src/services/` | Reusable logic: `matching.ts` (scoring), `botReply.ts` and `demoBots.ts` (demo people), `serializers.ts` (what we send back) |
| `server/src/data/` | The 115 skills and 24 demo users |
| `server/src/scripts/seed.ts` | `npm run seed` fills the database |
| `server/tests/` | Automated tests (`npm test`) |
| `web/src/pages/` | One file per screen (Landing, Dashboard, Discover, Chat…) |
| `web/src/components/` | Reusable pieces (Navbar, Footer, PersonCard, Avatar…) |
| `web/src/auth/` | Who is logged in (`AuthContext`) and unread counts (`SummaryContext`) |
| `web/src/lib/` | `api.ts` (all server calls), `types.ts` (data shapes) |
| `web/src/index.css` | Colours, fonts, shared styles |
| `web/src/main.tsx` | The list of page URLs (routes) |

## 4. Key ideas, in plain words

**Authentication (login).** When you log in, the server checks your password against a stored *hash* (a one-way scramble made with bcrypt, so real passwords are never stored). It then gives your browser a **JWT**: a signed ticket saying "this is user X". The ticket is kept in an **httpOnly cookie**, which JavaScript on the page cannot read, protecting it from theft. Every later request carries it automatically.

**Matching.** `server/src/services/matching.ts` scores a candidate: +2 for each skill they teach that you want, +1 for each skill you teach that they want, +10 if it works both ways (a *two-way swap*). Discover sorts by this score.

**Swipes vs matches.** A swipe is one person's opinion (like or pass). A match exists only when both liked each other. They are separate collections.

**State in React.** `useState` holds data a page is showing. `useEffect` runs code when the page appears, such as fetching from the API. Contexts (`AuthContext`) share data like "who is logged in" with every page.

**Polling.** Chat is not instant. The page asks the server "any new messages?" every 5 seconds. Real-time chat would use **WebSockets** instead (a connection that stays open so the server can push).

**Demo bots.** In development the demo users act like real people (they like you back and reply) so you can try the whole app alone. This is switched off in production.

**Validation.** `zod` checks input on the server. The frontend can be bypassed, so the server must never trust it.

**Hardening.** A working app is not yet a safe one. Look at `server/tests/hardening.test.ts`: each test is a way a stranger (or a bug) could misuse the API, and the test proves it gets a clear 4xx instead of a crash. Notice the login code compares the password against a dummy hash when the email is unknown, so an attacker can't learn which emails exist from the response time.

**Tailwind CSS.** Styling is done with small classes in the markup, like `rounded-xl p-4`. The brand colours and fonts are defined once in `index.css`.

## 5. Running it

```bash
# 1. database (needs MongoDB running on port 27017)
# 2. API
cd server && npm install && npm run seed && npm run dev      # http://localhost:4000
# 3. website
cd web && npm install && npm run dev                          # http://localhost:5173
# tests
cd server && npm test
```

Demo accounts end in `@skillswap.demo` with password `Demo@1234` (for example `diya_s@skillswap.demo`).

## 6. Glossary: the terms from "what next"

- **Deployment**: putting the site on the internet. The database goes to **MongoDB Atlas** (a free hosted database), the API and website go to hosting services.
- **Environment variables (`.env`)**: settings and secrets kept outside the code (database address, JWT secret). Never commit real secrets.
- **OAuth / social login**: "Log in with Google" without handing us a password. We removed it for now because it needs Google and GitHub developer setup.
- **Notifications**: telling a user something happened (new like, new message) without them looking for it.
- **WebSockets**: a live connection for instant updates, such as real-time chat.
- **Email verification**: proving an email belongs to you by clicking a link.
- **Forgot password**: a flow that emails a one-time link to set a new password.
- **Rate limiting**: capping how many requests one visitor can make, to stop spam. Login and the FAQ question box already have it.
- **Moderation**: reviewing user content (like FAQ questions) before it is shown.
- **API**: the set of URLs the backend offers. The full list is in `README.md`.
- **Seed**: filling a fresh database with starter data.

## 7. A good way to learn from here

1. Open the app, do one action (like a person), and follow it through section 2 in the code.
2. Change something small: a heading in `web/src/pages/Landing.tsx`, then watch the page update.
3. Read one test in `server/tests/` to see how a feature is expected to behave.
4. Add one tiny feature yourself, such as a new field on the profile. You will touch the model, controller, API call and page, which covers the whole flow.

Ask for any part to be explained in more depth, and I will go through the code with you.
