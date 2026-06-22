# CivicCare — React Version

A React (Vite) rebuild of the original CivicCare HTML/CSS/JS Smart India Hackathon project. Citizens report civic issues (potholes, garbage, water leakage, streetlights); the system routes them to the right department and role-based dashboards let staff track and resolve them.

## What changed from the original repo
The original project was a single-page app using React via CDN `<script>` tags + Babel-in-browser (`app.js`, `index.html`, `style.css`) with one dashboard view. This version is a proper Vite + React project with:
- Real component structure, React Router, and a context-based auth layer
- A **mock API module** (`src/api/mockApi.js`) simulating network calls/delay — swap it for real `fetch`/`axios` calls to a backend later
- **Four separate role-based UIs**, each with its own sidebar/navigation and views:
  - **Citizen** — report issues, view personal dashboard, track "My Complaints"
  - **Municipal Admin** — city-wide overview with charts, all-complaints table, assign issues to workers
  - **Electrician** — task queue for electrical complaints (streetlights etc.), completed jobs log
  - **Field Worker** — task queue for sanitation/roads/water complaints, completed jobs log

## Demo accounts (password: `1234`)
| Role | Email |
|---|---|
| Citizen | citizen@civiccare.com |
| Municipal Admin | municipal@civiccare.com |
| Electrician | electrician@civiccare.com |
| Field Worker | fieldworker@civiccare.com |

You can also sign up as a new citizen from the login screen.

## Getting started
```bash
npm install
npm run dev
```
Then open the printed local URL (default `http://localhost:5173`).

To build for production:
```bash
npm run build
npm run preview
```

## Project structure
```
src/
  api/mockApi.js          # dummy backend: auth, issues CRUD, stats
  context/AuthContext.jsx # login/signup/logout + session persistence
  components/             # DashboardLayout, IssueCard, badges, modal, etc.
  pages/
    Login.jsx
    citizen/               # CitizenDashboard, ReportIssue, MyComplaints
    municipal/              # MunicipalOverview, AllComplaints, AssignDepartments
    electrician/            # WorkerTasks, ElectricianTasks, ElectricianCompleted
    fieldworker/            # FieldworkerTasks, FieldworkerCompleted
  styles/global.css
```

## Connecting a real backend
Replace the functions in `src/api/mockApi.js` (`loginApi`, `getIssues`, `createIssue`, `updateIssueStatus`, `assignIssue`, `getDashboardStats`, etc.) with real HTTP calls — every page already calls these functions and awaits a promise, so no component code needs to change.
# CivicCare
