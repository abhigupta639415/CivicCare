# CivicCare — Crowdsourced Civic Issue Reporting & Resolution System

**Smart India Hackathon 2025 · Problem Statement SIH25031**  
Government of Jharkhand · Clean & Green Technology

Live frontend: https://civic-care-navy.vercel.app

---

## Solution Overview

CivicCare connects citizens, municipal administrators, electricians, and field workers in one accountable workflow:

1. **Easy Reporting:** Attach up to 3 compressed photos (camera or gallery), auto-detect GPS location with a draggable Leaflet/OpenStreetMap pin, reverse-geocode addresses via backend-proxied Nominatim, and dictate complaints in **English or Hindi** using the Web Speech API.
2. **Smart Categorization & Prioritization:** Server-side pluggable classifier (`server/src/services/classifier.js`) supporting **English + Hindi keyword rules** (with optional Gemini API hook via `CLASSIFIER_PROVIDER=gemini`). Critical hazards (open manhole, live wire, major water main break) are automatically flagged **Critical** (24h SLA).
3. **Auto-Routing:** Issues are mapped to the responsible department/role (Electrical → Electrician; Roads/Sanitation/Water/Drainage → Field Worker) and Ranchi ward/zone. Of the people with that role, the one with the fewest open complaints gets it. Admins can manually reassign anytime.
4. **Resolution Proof & Accountability:** Staff must attach an **after photo** to mark an issue Resolved. Citizens inspect side-by-side **Before / After** evidence, then **Confirm & Rate (1–5 stars)** or **Reopen** with a reason. Full `who / what / when` activity timelines are visible to every role.
5. **Differentiators:** Duplicate detection (~50m + category + text similarity) with one-click upvote, admin duplicate merging, priority-boosting upvotes, **Public Issue Map** with marker clustering, **Admin Heatmap**, **Department Leaderboard**, **SLA overdue alerts**, and spam control (per-user rate limits + admin hide/restore).
6. **Inclusion & Reliability:** the whole app in **English and Hindi** (`react-i18next`), **PWA** (manifest + service worker), **offline report queue** with automatic sync, a tab bar on phones, keyboard-accessible dialogs, high contrast, three text sizes, and reduced motion.

---

## Design

The look takes its cues from Indian government portals and the Digital Brand Identity Manual (DBIM) for colour, type and footer, and from GIGW for accessibility.

- **Layout:** a top strip with display controls, a white masthead and menu bar, breadcrumbs, and a footer with policies and the date of the last update. Complaints are listed in tables, on phones as short entries.
- **Colours** (`src/styles/tokens.css`): white and light, with the teal of the CivicCare logo. Its orange marks the one main action, lodging a complaint. Only the top strip and the footer are dark. Green, amber, red and blue only ever mean status, always with an icon and a word.
- **Type:** Noto Sans, one family for English and Hindi.
- **Transitions** (`src/utils/transitions.js`, `src/hooks/useMarker.js`, `useReveal.js`): a soft ripple and a small press on buttons, one marker that slides along the menu and the tabs, a tick on the button after logging in, and dark colours that spread from the button that was pressed. Pages, panels and lists rise in briefly. Everything answers something the reader did, takes about half a second at most, and is left out for people who ask their device for reduced motion.
- **Not an official site:** the strip, the notice on the home page and the footer say that this is a prototype. It does not use the State Emblem or the logo of any government body.

---

## Architecture

```mermaid
flowchart LR
  Citizen["Citizen / Staff Browser (React + Vite PWA)"] -->|HTTPS + JWT| API["Node.js / Express API (/server)"]
  Citizen -.->|Offline Queue| Local["localStorage + Service Worker"]
  API --> Mongo["MongoDB Atlas (Mongoose)"]
  API --> Cloud["Cloudinary (Image Storage)"]
  API --> Nom["OpenStreetMap Nominatim (Cached Proxy)"]
  API --> Mail["Email: Brevo or SMTP (Optional)"]
  API --> AI["Classifier (EN+HI Rules / Optional Gemini)"]
```

---

## Project Structure

```
civiccare/
├── public/                 # manifest.json, sw.js, logo/ (the CivicCare logo and app icons)
├── src/
│   ├── api/                # index.js facade, client.js (real REST), mockApi.js (sample data for the demo)
│   ├── components/         # AppShell, Header, Footer, SignIn, Figures, Progress, DataTable, IssueSheet,
│   │                       # LocationPickerMap, PhotoPicker, VoiceInputButton, NotificationBell, …
│   ├── context/            # AuthContext (JWT + /auth/me check in the background), ThemeContext
│   ├── hooks/              # useIssues, useSelectedIssue (?issue= in the address), usePhotos, useDemo
│   ├── i18n/               # en.js, hi.js, info.js (about, help, privacy, …)
│   ├── pages/
│   │   ├── Landing.jsx     # Home page with the logins, the demo, services, figures and time limits
│   │   ├── account/        # RoleChoice, SignInPage (one per role), ForgotPassword, ResetPassword
│   │   ├── PublicMap.jsx   # Clustered public map + admin heatmap
│   │   ├── citizen/        # CitizenDashboard, ReportIssue, MyComplaints
│   │   ├── municipal/      # MunicipalOverview, AllComplaints, AssignDepartments, StaffCodes
│   │   └── worker/         # WorkerTasks, CompletedJobs (electricians and field workers)
│   ├── styles/             # tokens.css (colours, type), base, layout, components, pages
│   └── utils/              # journey.js (stages, deadlines), categories.js, leafletIcons.js, offlineQueue.js, …
├── tests/                  # journey.test.js, i18n.test.js
├── server/
│   ├── src/
│   │   ├── config/         # env.js, db.js, constants.js (SLA, categories, Ranchi wards)
│   │   ├── middleware/     # auth.js (JWT/RBAC), errorHandler.js, rateLimiters.js, upload.js
│   │   ├── models/         # User.js, Issue.js (2dsphere geo index), Notification.js, StaffCode.js
│   │   ├── routes/         # auth, staffCodes, issues, stats, notifications, uploads, geocode
│   │   ├── services/       # classifier, routing, staffCodes, storage, notifications, geocode, duplicates
│   │   ├── app.js, index.js, seed.js
│   └── tests/services.test.js
├── render.yaml             # Render backend blueprint
└── vercel.json             # Vercel SPA rewrite rules
```

---

## Local Setup

### 1. Backend (`/server`)
```bash
cd server
cp .env.example .env       # Fill in MONGO_URI, JWT_SECRET, SEED_DEMO_PASSWORD (and optional Cloudinary/SMTP)
npm install
npm run seed               # Seeds 6 users + 8 Ranchi issues
npm test                   # Runs unit tests (classifier, duplicates, SLA, wards)
npm run dev                # Starts API on http://localhost:5000
```

### 2. Frontend (root)
```bash
cp .env.example .env.local # Set VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                # Starts Vite on http://localhost:5173
npm test                   # Runs unit tests (report stages, deadlines, English/Hindi texts)
```

> **Mock Mode (no backend required):** set `VITE_USE_MOCK=true` in `.env.local`.

---

## Environment Variables

### Frontend (`.env.example`)
| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api` or `https://civiccare-api.onrender.com/api`) |
| `VITE_USE_MOCK` | `true` to run the whole site on sample data instead of the backend |
| `VITE_SHOW_DEMO` | `false` to leave out the demo (shown by default) |

### Backend (`server/.env.example`)
| Variable | Purpose |
|---|---|
| `PORT` | Server port (default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Strong random secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | Image storage (falls back to local `server/uploads/` in dev if unset) |
| `CLASSIFIER_PROVIDER` | `rules` (default EN+HI keyword classifier) or `gemini` |
| `AI_API_KEY` | Optional API key when using `CLASSIFIER_PROVIDER=gemini` |
| `BREVO_API_KEY` | Sends email through [Brevo](https://www.brevo.com) over HTTPS. Needed for "Forgot password" on a free Render service, which cannot reach SMTP ports |
| `SMTP_HOST` / `PORT` / `SECURE` / `USER` / `PASS` | Sends email over SMTP instead, when `BREVO_API_KEY` is empty |
| `MAIL_FROM` | Sender, e.g. `CivicCare <you@example.com>`. With Brevo it must be a sender you have verified there |
| `APP_URL` | Address of the site for links in emails (default: the first `https://` address in `CLIENT_ORIGIN`) |
| `SEED_DEMO_PASSWORD` | Demo account password used by `npm run seed` and `npm run reset-demo` (8+ characters) |
| `STAFF_SIGNUP_CODE` | Office code that municipal officers type in to register (8+ characters). They cannot register while it is empty. Officers make the codes for all other staff in the app |

---

## API Endpoints

| Method | Path | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check & active storage/classifier mode |
| `POST` | `/api/auth/register` | Public | Register. The staff roles need `staffCode` |
| `GET` `POST` | `/api/staff-codes` | Admin | List the codes for new staff, or make one for an electrician or field worker |
| `DELETE` | `/api/staff-codes/:id` | Admin | Cancel a code that has not been used |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT. With `role`, accounts of another role are refused |
| `POST` | `/api/auth/forgot-password` | Public (5/15 min) | Email a link to set a new password. Answers the same whether or not the account exists |
| `POST` | `/api/auth/reset-password` | Public | Set a new password with the code from the link, which ends all earlier sessions |
| `GET` | `/api/auth/me` | Auth | Current authenticated user profile |
| `GET` | `/api/auth/workers` | Admin | List electricians & field workers |
| `GET` | `/api/issues/public` | Public | Public map issues (PII stripped) |
| `POST` | `/api/issues/classify` | Auth | Live category/priority/department preview |
| `POST` | `/api/issues/check-duplicates` | Auth | Find open similar issues within ~50m |
| `GET` | `/api/issues` | Auth (RBAC) | Citizens: own; Staff: dept/assigned; Admin: all |
| `POST` | `/api/issues` | Auth (10/hr) | Create report with auto-triage, SLA & auto-routing |
| `GET` | `/api/issues/:id` | Auth (RBAC) | Single issue details & timeline |
| `PATCH` | `/api/issues/:id/status` | Staff/Admin | Update status (`Resolved` requires proof photo) |
| `PATCH` | `/api/issues/:id/assign` | Admin | Manually assign/reassign worker |
| `POST` | `/api/issues/:id/upvote` | Auth | Toggle upvote & update priority score |
| `POST` | `/api/issues/:id/confirm` | Citizen/Admin | Confirm (+ 1–5 rating) or reopen with reason |
| `POST` | `/api/issues/:id/merge` | Admin | Merge duplicate report into primary issue |
| `PATCH` | `/api/issues/:id/flag` | Auth (hide: Admin) | Flag spam or hide/restore report |
| `GET` | `/api/stats` | Auth | Dashboard counts, charts, leaderboard & heatmap |
| `GET` | `/api/notifications` | Auth | User notifications + unread count |
| `PATCH` | `/api/notifications/:id/read` | Auth | Mark one notification read |
| `PATCH` | `/api/notifications/read-all` | Auth | Mark all notifications read |
| `POST` | `/api/uploads/images` | Auth | Upload up to 3 images (Cloudinary / dev fallback) |
| `GET` | `/api/geocode/reverse` | Public | Rate-limited cached Nominatim reverse geocode |

---

## Logins

| Page | For | Opens |
|---|---|---|
| `/login` | Citizens | `/citizen` |
| `/login/organisation` | Staff, who choose their role here first | the login page of that role |
| `/login/organisation/municipal` | Municipal officers | `/municipal` |
| `/login/organisation/electrician` | Electricians | `/electrician` |
| `/login/organisation/fieldworker` | Field workers | `/fieldworker` |

An account works only at the page of its own role, and the server checks the role again on every request. The organisation has a solid teal menu bar, so that it is clear which part you are in.

**Registering.** Everyone can create an account with their own email address. Staff also need a code, because without it anyone could register as a municipal officer, change complaints and read who lodged them.

| Who | Code | From |
|---|---|---|
| Citizen | none | |
| Electrician, field worker | A code such as `K7MP-4XTQ`, for one person and one role, valid for 7 days | A municipal officer, who makes it under **Staff codes** (`/municipal/staff`). The list there shows who has used which code, and codes that have not been used can be cancelled |
| Municipal officer | `STAFF_SIGNUP_CODE` on the server | Whoever runs the website. Until it is set, officers cannot register |

**Forgot password** emails a link that works once, for 30 minutes. It needs `BREVO_API_KEY` or `SMTP_HOST`; without them the page says that the site cannot send email. In local development the link is written to the server console instead. Demo accounts are left out, and no email is ever sent to them.

---

## Demo

The home page and the login page of each role have a button that opens the demo at once, with nothing to fill in. It can also be opened by typing: the password is `Demo@1234` for `citizen@`, `municipal@`, `electrician@` and `fieldworker@civiccare.com`.

The demo runs on sample data in the browser (`src/api/mockApi.js`) and never calls the server, so it opens immediately, needs no settings and cannot show or change real complaints. The word "Demo" beside the logo says so. Changes are kept until the browser tab is closed, so a complaint can be lodged as a citizen, assigned as an officer and finished as a worker. Set `VITE_SHOW_DEMO=false` to leave the demo out.

---

## Seeded Demo Accounts (Local / Staging Only)

Run `npm run seed` inside `/server`. All demo accounts receive the password from `SEED_DEMO_PASSWORD` in `server/.env` (there is no default). `npm run seed` also **deletes all existing issues and notifications**. If demo login says "Invalid email or password", run `npm run reset-demo` instead: it sets the demo passwords and leaves reports untouched.

These are accounts in the database, with real access to it. The demo on the website does not use them. The server refuses `Demo@1234` as their password, because it is public.

| Role | Email | Ward / Area |
|---|---|---|
| Citizen | `citizen@civiccare.com` | Ward 12 · Lalpur |
| Municipal Admin | `municipal@civiccare.com` | Ranchi Municipal HQ |
| Electrician | `electrician@civiccare.com` | Zone A · Electrical |
| Field Worker | `fieldworker@civiccare.com` | Zone B · Sanitation |

---

## Deployment

### Backend → Render
1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint** and select `render.yaml` (or create a Web Service with Root Directory `server`, Build `npm install`, Start `npm start`, Health Check `/api/health`).
3. Set `MONGO_URI`, `CLOUDINARY_*`, and `CLIENT_ORIGIN` (your Vercel URL). `JWT_SECRET` is auto-generated.
4. For "Forgot password", set `BREVO_API_KEY` and `MAIL_FROM`. For municipal officers to register, set `STAFF_SIGNUP_CODE`.
5. Run `npm run seed` once via Render Shell (with `SEED_DEMO_PASSWORD` set) if you want sample Ranchi data.

### Frontend → Vercel
1. Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
2. Leave `VITE_USE_MOCK` at `false`. The demo is shown unless `VITE_SHOW_DEMO=false`.
3. `vercel.json` is already configured for React Router SPA rewrites.
4. Redeploy.
