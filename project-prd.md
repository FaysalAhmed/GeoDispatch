# GeoDispatch — Project Requirements Document

A full-stack geo-enabled dispatch tracking system built to demonstrate competency for the Grab Geo Capabilities team.

---

## 1. Overview

**GeoDispatch** is a real-time dispatch and route optimization platform that simulates Grab's core map service. It manages driver partners, tracks their location, assigns delivery tasks, and visualizes everything on an interactive map.

**Goal:** Demonstrate proficiency across every requirement in the Grab JD — GIS, React, TypeScript, Go, AWS/K8s, build tooling, and testing.

---

## 2. Tech Stack & JD Coverage

| JD Requirement | How GeoDispatch covers it |
|---|---|
| React.js, TypeScript, HTML5, CSS3 | Frontend built with React 19 + TypeScript + Vite (ESBuild) |
| RESTful API, Axios | Axios client consuming NestJS + Go APIs |
| Rollup/ESBuild | Vite (uses Rollup + ESBuild internally) for production bundling |
| Git, pnpm | Monorepo with pnpm workspaces |
| GIS, map-making | Mapbox GL JS for map rendering, PostGIS for spatial queries |
| Mapbox, OSM | Mapbox tiles + OSM road data via PostGIS imported datasets |
| AWS + K8s | Deployed to EKS via Helm charts with YAML config |
| Go | Go microservice for geospatial route optimization |
| Python | Python ETL script for geodata ingestion pipeline |
| CRUD operations | Full CRUD on drivers, tasks, zones |
| Unit + functional + E2E tests | Vitest (unit), Supertest (functional), Playwright (E2E) |
| CS fundamentals | Rate-limited APIs, geospatial indexing, pub/sub event bus |

---

## 3. Architecture

```
┌─────────────────────────────────────────────────┐
│                 React SPA (Vite)                  │
│         Mapbox GL JS · Axios · Zustand            │
└──────────────────┬──────────────────────────────┘
                   │ HTTP/REST
          ┌────────┴────────┐
          │  API Gateway    │  — NestJS + Express
          │  (NestJS)       │
          └──┬─────────┬───┘
             │         │
    ┌────────┴──┐  ┌──┴──────────┐
    │ Go Service │  │ PostgreSQL  │
    │ (route opt)│  │ + PostGIS   │
    └────────────┘  └─────────────┘
                        │
                   ┌────┴────┐
                   │ Python  │  ETL script
                   └─────────┘
```

### Microservices

**A. Frontend (React + TypeScript + Vite)**
- Map view with real-time driver markers (Mapbox GL JS)
- Dispatch dashboard — create, assign, track delivery tasks
- Zone management UI — draw geofences on the map
- Driver management CRUD
- Axios client with interceptors, error handling, retry logic
- State management with Zustand

**B. API Gateway (NestJS)**
- RESTful endpoints for drivers, tasks, zones
- WebSocket gateway for real-time location updates
- Rate limiting, validation, error handling
- Integration tests with Supertest

**C. Go Route Optimizer (Go)**
- gRPC or HTTP service for route calculation
- Nearest-driver matching using spatial queries
- Delivery sequence optimization (traveling salesman)
- Unit tests in Go

**D. PostgreSQL + PostGIS**
- Spatial indexing on driver/task locations
- Geofencing queries (ST_Within, ST_DWithin)
- OSM road network imported for route calculations

**E. Python ETL (Python)**
- Script to download and import OSM data into PostGIS
- Data cleaning and transformation pipeline

---

## 4. Features & Epics

### Epic 1: Driver Management
- [ ] CRUD API for driver profiles (name, vehicle, status)
- [ ] Driver location tracking via WebSocket (simulated GPS)
- [ ] Driver status: online, offline, en-route, delivering
- [ ] Map markers colored by driver status

### Epic 2: Delivery Task Management
- [ ] Create delivery task with pickup/dropoff locations
- [ ] Assign nearest available driver (Go service)
- [ ] Real-time task status tracking
- [ ] ETA calculation based on route distance

### Epic 3: Geofencing & Zones
- [ ] Draw geofence polygons on Mapbox map
- [ ] Store zones in PostGIS as Polygon geometries
- [ ] Alert when driver enters/exits a zone
- [ ] Zone-based task filtering

### Epic 4: Route Optimization
- [ ] Go service: calculate shortest path between points
- [ ] Batch-optimize multi-stop delivery sequences
- [ ] Visualize optimized routes on the map

### Epic 5: Operations Dashboard
- [ ] Overview map showing all active drivers + tasks
- [ ] Filter by zone, driver status, task status
- [ ] Click driver marker → show info card
- [ ] Real-time updates via WebSocket

---

## 5. API Design (Key Endpoints)

### Drivers
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/drivers` | List drivers (supports ?near=lng,lat&radius=km) |
| POST | `/api/drivers` | Create driver |
| GET | `/api/drivers/:id` | Get driver details + current location |
| PATCH | `/api/drivers/:id` | Update driver |
| DELETE | `/api/drivers/:id` | Deactivate driver |
| PATCH | `/api/drivers/:id/location` | Update GPS location |

### Tasks
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List tasks (filterable by status, zone) |
| POST | `/api/tasks` | Create delivery task |
| GET | `/api/tasks/:id` | Get task details + route |
| PATCH | `/api/tasks/:id` | Update task status |
| POST | `/api/tasks/:id/assign` | Assign to driver (calls Go optimizer) |

### Zones
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/zones` | List all geofence zones |
| POST | `/api/zones` | Create zone (GeoJSON polygon) |
| DELETE | `/api/zones/:id` | Delete zone |

### Go Service (internal)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/optimize/nearest` | Find nearest driver to a point |
| POST | `/api/optimize/route` | Calculate optimal route for multi-stop |

---

## 6. Data Model

```
Driver {
  id: UUID
  name: string
  vehicle_type: enum (car, bike, foot)
  status: enum (online, offline, busy)
  current_location: GEOGRAPHY(Point)
  last_seen: timestamp
  created_at: timestamp
}

DeliveryTask {
  id: UUID
  pickup_location: GEOGRAPHY(Point)
  dropoff_location: GEOGRAPHY(Point)
  status: enum (pending, assigned, in_progress, delivered, cancelled)
  assigned_driver_id: UUID (FK)
  route_geometry: GEOGRAPHY(LineString)
  estimated_distance: float (meters)
  estimated_duration: int (seconds)
  created_at: timestamp
}

Zone {
  id: UUID
  name: string
  boundary: GEOGRAPHY(Polygon)
  created_at: timestamp
}
```

---

## 7. Infrastructure & DevOps

### AWS EKS Deployment
- `infra/k8s/` — Kubernetes manifests for all services
- `infra/helm/` — Helm chart for parameterized deployment
- Ingress controller with TLS termination
- Horizontal Pod Autoscaler based on CPU/memory
- ConfigMaps and Secrets for environment config

### CI/CD (GitHub Actions)
- Lint + typecheck + test on PR
- Build Docker images, push to ECR
- Deploy to EKS dev namespace on merge to main

### Docker
- Multi-stage Dockerfiles for Node.js, Go, Python services
- Docker Compose for local development (PostGIS, services)
- `.dockerignore` for each service

---

## 8. Testing Strategy

| Layer | Tool | Scope |
|-------|------|-------|
| Unit | Vitest (frontend), Go test, Jest (NestJS) | All services, >80% coverage |
| API / Integration | Supertest + testcontainers | All API endpoints against real PostGIS |
| E2E | Playwright | Full user flows: create task → assign → track → deliver |
| Load | k6 | Simulate 1000 concurrent driver location updates |

---

## 9. Deliverables & Milestones

### Week 1 — Foundation
- [ ] Monorepo setup (pnpm workspaces + Go module)
- [ ] NestJS API skeleton with CRUD for drivers
- [ ] React app with Mapbox map rendering
- [ ] Docker Compose with PostGIS
- [ ] Axios client with types

### Week 2 — Core Features
- [ ] Driver location tracking via WebSocket
- [ ] Delivery task CRUD with spatial queries
- [ ] Driver markers on map + status colors
- [ ] Unit + integration tests for API

### Week 3 — Go Service + Optimization
- [ ] Go route optimizer service
- [ ] Nearest-driver matching endpoint
- [ ] Task assignment flow (NestJS → Go)
- [ ] Route visualization on map

### Week 4 — Geofencing + Polish
- [ ] Zone CRUD with Mapbox draw
- [ ] Geofence enter/exit events
- [ ] AWS EKS deployment with Helm
- [ ] CI/CD pipeline
- [ ] E2E tests with Playwright
- [ ] Python ETL script for OSM import

---

## 10. How This Maps to Interview Talking Points

| Interview Topic | Where it shows in the project |
|---|---|
| "Tell me about a map service you built" | Full GeoDispatch architecture — live demo |
| "How do you handle geospatial data?" | PostGIS spatial queries, ST_DWithin, geo-indexing |
| "React performance at scale" | Virtualized driver markers, WebSocket batching |
| "Microservices communication" | NestJS ↔ Go via gRPC + pub/sub |
| "Testing approach" | 3-layer test suite in CI |
| "K8s experience" | Helm charts, HPA, ingress, config management |
| "Collaboration with product" | PRD reflects product thinking + user stories |
