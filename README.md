# GeoDispatch

A full-stack geo-enabled dispatch tracking system — a real-time dispatch and route optimization platform that manages driver partners, tracks their locations, assigns delivery tasks, and visualizes everything on an interactive map.

Built to demonstrate competency across GIS, React, TypeScript, Go, AWS/K8s, build tooling, and testing.

---

## Architecture

```
React SPA (Vite + Mapbox GL JS + Zustand + Axios)
        |
   HTTP/REST (port 5173 -> proxy :3000)
        |
   NestJS API Gateway (port 3000)
   - REST endpoints (drivers, tasks, zones)
   - WebSocket gateway (real-time location)
   - Rate limiting, validation
       /               \
      /                 \
Go Route Optimizer    PostgreSQL + PostGIS
(gRPC/HTTP)            - Spatial indexing
- Nearest driver       - Geofencing queries
- Route optimization   - OSM road network
                           |
                        Python ETL
                        (OSM data import)
```

---

## Directory Structure

```
GeoDispatch/
├── package.json                 # Root monorepo config
├── pnpm-workspace.yaml          # pnpm workspace definition
├── tsconfig.base.json           # Shared TypeScript base config
├── .prettierrc                  # Code formatting config
├── project-prd.md               # Full project specification
│
├── packages/
│   ├── api/                     # NestJS API Gateway (backend)
│   │   └── src/
│   │       ├── main.ts          # App bootstrap (port 3000)
│   │       ├── app.module.ts    # Root module
│   │       └── drivers/         # Drivers CRUD module
│   │
│   ├── frontend/                # React SPA (client)
│   │   └── src/
│   │       ├── main.tsx         # React DOM entry point
│   │       ├── App.tsx          # Main app component
│   │       └── assets/          # Static assets
│   │
│   └── shared/                  # Shared TypeScript types
│       └── src/
│           └── index.ts         # Driver, DeliveryTask, Zone types
│
└── services/
    └── route-optimizer/         # Go microservice
        └── main.go              # Route optimization stub
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript, Vite, Mapbox GL JS, Zustand, Axios |
| **Backend** | NestJS 11, TypeORM, Socket.IO, PostgreSQL + PostGIS |
| **Microservice** | Go 1.22 |
| **Infrastructure** | Docker, Kubernetes (EKS), Helm, GitHub Actions |
| **Testing** | Vitest, Supertest, Playwright, k6 |

---

## Prerequisites

- **Node.js** >= 18
- **pnpm** >= 9
- **Go** 1.22+ (for route optimizer)
- **PostgreSQL** with PostGIS extension
- **Docker** (optional, for containerized development)

---

## Getting Started

```bash
# Install dependencies
pnpm install

# Run all packages in dev mode
pnpm dev

# Run individual packages
pnpm --filter @geodispatch/api dev
pnpm --filter @geodispatch/frontend dev
```

- **API Gateway**: http://localhost:3000
- **Frontend**: http://localhost:5173

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Run all packages in dev mode (parallel) |
| `pnpm build` | Build all packages |
| `pnpm lint` | Lint all packages |
| `pnpm test` | Run tests in all packages |
| `pnpm typecheck` | Type-check all packages |
| `pnpm format` | Format code with Prettier |
| `pnpm clean` | Remove `dist/` and `node_modules` |

---

## Packages

| Package | Description |
|---------|-------------|
| `@geodispatch/api` | NestJS API Gateway with REST + WebSocket endpoints |
| `@geodispatch/frontend` | React SPA with map visualization |
| `@geodispatch/shared` | Shared TypeScript types and interfaces |

---

## Status

Early-stage development. The monorepo structure is set up with working Drivers CRUD on the API, a scaffolded React frontend, and a Go service stub. See `project-prd.md` for the full roadmap.
