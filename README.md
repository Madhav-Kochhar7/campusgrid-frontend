# CampusGrid

CampusGrid is a distributed campus compute operations and workload orchestration frontend. It brings cluster topology monitoring, containerized job submission, searchable workload history, real-time job logs, and hardware node onboarding into one unified interface.

## Routes & Modules

| Route | Page | Description |
|---|---|---|
| `/` | Landing Page | Product overview, live cluster snapshot, platform modules, workflow steps, and direct launch into `/overview`. |
| `/overview` | Overview | Live cluster metric strip, interactive SVG node topology (`ClusterMap`), recent jobs queue, and system activity feed. (`/dashboard` redirects here.) |
| `/submit` | Submit Job | Dispatch Docker workloads with Light/Standard/Heavy resource profiles, GPU toggle, timeout configuration, parallel multi-node sharding, and Dockerfile/shard mapper previews. |
| `/jobs` | Job History | Filterable and searchable (`?q=`) workload table with status filters (`All`, `Active`, `Completed`, `Failed`), chunk progress bars, artifact downloads, retry, and delete actions. |
| `/jobs/:id` | Job Detail | Real-time stdout/stderr log stream, shard progress tracker, CPU/RAM telemetry charts, and result download. |
| `/contribute` | Contribute | Step-by-step hardware contributor onboarding with setup commands, infrastructure token copy, `.env` snippet, and health diagnostics. |

## Tech Stack

- **Framework & Build:** React 18, Vite (`React.lazy` + `Suspense` route splitting and Rollup `manualChunks`)
- **Routing & State:** React Router DOM, TanStack React Query, Context API (`AuthContext`, `ToastContext`)
- **HTTP & Data:** Axios REST client (`src/api/axios.js`) with static JSON endpoints and `localStorage` persistence
- **Styling:** Tailwind CSS with CSS custom properties
- **Charts & Motion:** Recharts, Framer Motion
- **Testing:** Jest, React Testing Library, `@testing-library/jest-dom`

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server (default port 3000 via vite.config.js)
npm run dev

# Run unit and integration tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables & REST API Mode

See [`.env.example`](./.env.example):

```env
VITE_API_URL=/api
```

- **Standalone mode (default when `VITE_API_URL` is unset):** `src/api/jobs.js` and `src/api/nodes.js` fetch seed data over HTTP via Axios from `public/api/jobs.json` and `public/api/nodes.json`, and merge user-created or deleted jobs persisted in `localStorage` (`src/api/mockData.js`).
- **Backend mode (when `VITE_API_URL` is set):** API services send REST requests to `/jobs`, `/jobs/:id`, `/jobs/:id/logs`, and `/nodes` against `VITE_API_URL` (with `/api` proxying to `http://localhost:8000` configured in `vite.config.js`).

## Project Structure

```text
public/
└── api/            # Static REST JSON seeds (jobs.json, nodes.json)
src/
├── __mocks__/      # Jest style mock
├── __tests__/      # Jest + React Testing Library suites (StatusBadge, api, JobSubmitForm, JobsPage)
├── api/            # Axios client, env config, jobs/nodes services, and localStorage merge helpers
├── components/
│   ├── charts/     # ClusterMap SVG topology & Recharts sparklines
│   ├── jobs/       # JobSubmitForm & JobTable
│   ├── layout/     # TopNav & Layout shell
│   ├── nodes/      # Node display components
│   └── ui/         # Button, Chip, Meter, MetricCell, HeroBand, StatusBadge, CodeBlock
├── context/        # AuthContext & ToastContext
├── hooks/          # useJobs, useJobSocket, useNodes
└── pages/          # Lazy-loaded route pages (LandingPage, DashboardPage, SubmitJobPage, JobsPage, JobDetailPage, ContributePage)
```

## Deployment (Vercel)

[vercel.json](./vercel.json) configures SPA rewrites (`/(.*) -> /index.html`) so `/` serves the Landing Page directly and client-side routes (`/overview`, `/submit`, `/jobs`, `/contribute`) resolve cleanly on refresh while static assets under `/api/*.json` continue to be served.
