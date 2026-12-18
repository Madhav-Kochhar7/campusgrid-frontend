# CampusGrid Frontend

CampusGrid is a distributed campus compute operations and workload orchestration web console. This repository contains the React frontend connected to the FastAPI backend (`https://github.com/Madhav-Kochhar7/campusgrid`, hosted on Render at `https://campusgrid-api.onrender.com`).

## Routes & Modules

| Route | Page | Access | Description |
|---|---|---|---|
| `/` | Landing Page | Public | Product overview, live platform summary, architecture workflow, and entry points into the console. |
| `/login` | Login Page | Public | Role-aware authentication (`submitter` / `contributor`) backed by `POST /auth/mock-login`. Redirects authenticated users to `/overview`. |
| `/overview` | Overview | Protected | Live cluster metric cells, interactive SVG node topology (`ClusterMap`), recent jobs queue, and resource telemetry (`/dashboard` redirects here). |
| `/submit` | Submit Job | Protected | Dispatch Docker workloads with Light/Standard/Heavy profiles, GPU toggle, timeout controls, and parallel sharding (`row_range`, `file_list`, `param_grid`). |
| `/jobs` | Job History | Protected | Searchable (`?q=`) and filterable workload table with shard progress indicators, artifact downloads, one-click retry, and deletion. |
| `/jobs/:id` | Job Detail | Protected | Real-time WebSocket (`useJobSocket`) log stream, shard execution breakdown, CPU/RAM metrics, and ZIP result download. |
| `/contribute` | Contribute | Protected | Step-by-step worker node onboarding with agent installer script from the main repo, session token copy, environment config, and scheduler URL. |

## Tech Stack

- **Framework & Build:** React 18, Vite (`React.lazy` + `Suspense` route splitting and Rollup `manualChunks`)
- **Routing & State:** React Router DOM, TanStack React Query, Context API (`AuthContext`, `ToastContext`)
- **API & Real-Time:** Axios REST client (`src/api/axios.js`), URL resolver (`src/api/env.js`), native WebSocket hook (`src/hooks/useJobSocket.js`), and payload adapters (`src/utils/normalize.js`)
- **Styling:** Tailwind CSS with CSS custom properties
- **Charts & Motion:** Recharts, Framer Motion
- **Testing:** Jest, React Testing Library, `@testing-library/jest-dom`

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server on port 3000 (vite.config.js proxies /auth, /jobs, /nodes, /health, /ws, /api to localhost:8000)
npm run dev

# Run unit and integration tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables & Backend Connection

See [`.env.example`](./.env.example):

```env
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

- When `VITE_API_URL` is omitted, [`src/api/env.js`](./src/api/env.js) defaults to the hosted Render backend at `https://campusgrid-api.onrender.com`.
- When `VITE_WS_URL` is omitted, WebSocket connections automatically derive `wss://` or `ws://` from `VITE_API_URL`.
- API requests attach JWT session tokens stored in `sessionStorage` (`cg_session`) via [`src/api/axios.js`](./src/api/axios.js).

### Backend API Endpoints Used

| Endpoint | Client Module | Purpose |
|---|---|---|
| `POST /auth/mock-login` | `src/api/auth.js` | Authenticate user role and retrieve JWT session token |
| `POST /jobs`, `GET /jobs`, `GET /jobs/{id}`, `DELETE /jobs/{id}` | `src/api/jobs.js` | Submit, list, inspect, retry, and delete jobs |
| `GET /jobs/{id}/logs`, `GET /jobs/{id}/results` | `src/api/jobs.js` | Fetch historical logs and download result ZIP archives |
| `GET /nodes/available` | `src/api/nodes.js` | Fetch active worker node capacities and status |
| `WS /ws/jobs/{job_id}` | `src/hooks/useJobSocket.js` | Stream live job logs and status updates |

## Project Structure

```text
public/
└── _redirects      # Netlify SPA fallback routing
src/
├── __mocks__/      # Jest CSS mock
├── __tests__/      # Jest + React Testing Library suites (api, StatusBadge, JobSubmitForm, JobsPage)
├── api/            # Axios client (axios.js), env resolver (env.js), auth/jobs/nodes services
├── components/
│   ├── charts/     # ClusterMap SVG topology & Recharts sparklines
│   ├── jobs/       # JobSubmitForm & JobTable
│   ├── layout/     # TopNav & Layout shell
│   ├── nodes/      # Node grid components
│   └── ui/         # Button, Chip, Meter, MetricCell, HeroBand, StatusBadge, CodeBlock
├── context/        # AuthContext & ToastContext
├── hooks/          # useJobs, useJobSocket, useNodes
├── pages/          # LandingPage, LoginPage, DashboardPage, SubmitJobPage, JobsPage, JobDetailPage, ContributePage
└── utils/          # normalizeNode, normalizeJob, normalizeSplitBy, buildRetryPayload
```

## Deployment

- **Backend API:** Hosted on Render (`https://campusgrid-api.onrender.com`, repo: `https://github.com/Madhav-Kochhar7/campusgrid`).
- **Netlify:** [`public/_redirects`](./public/_redirects) handles client-side SPA routing (`https://campus-grid.netlify.app`).
- **Vercel:** SPA rewrites (`/(.*) -> /index.html`) route all frontend pages (`/overview`, `/submit`, `/jobs`, `/contribute`, `/login`) cleanly on refresh.

