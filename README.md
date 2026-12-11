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

- **Framework:** React 18, Vite 5
- **Routing & State:** React Router DOM v6, TanStack React Query v5
- **Styling:** Tailwind CSS 3 with CSS custom properties (`Inter Tight`, `Inter`, `JetBrains Mono`)
- **Charts & Motion:** Recharts, Framer Motion
- **Icons:** Heroicons, Lucide React

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server (default port 3000 via vite.config.js)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

> **Note:** The application currently runs in standalone frontend mode using synchronized client-side mock data and `localStorage` (`src/api/mockData.js`), with `/api` proxy configuration in `vite.config.js` for local backend integration.

## Project Structure

```text
src/
├── api/            # Mocked API clients (axios, jobs, nodes, mockData)
├── components/
│   ├── charts/     # ClusterMap SVG topology & Recharts sparklines
│   ├── jobs/       # JobSubmitForm & JobTable
│   ├── layout/     # TopNav & Layout shell
│   ├── nodes/      # Node display components
│   └── ui/         # Button, Chip, Meter, MetricCell, HeroBand, StatusBadge, CodeBlock
├── context/        # AuthContext & ToastContext
├── hooks/          # useJobs, useJobSocket, useNodes
└── pages/          # LandingPage, DashboardPage, SubmitJobPage, JobsPage, JobDetailPage, ContributePage
```

## Deployment (Vercel)

[vercel.json](./vercel.json) configures SPA rewrites (`/(.*) -> /index.html`) so `/` serves the Landing Page directly and client-side routes (`/overview`, `/submit`, `/jobs`, `/contribute`) resolve cleanly on refresh.
