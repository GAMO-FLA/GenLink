# GenLink

## Rwanda's Innovation Platform

GenLink connects innovators, entrepreneurs, and opportunities across Rwanda to accelerate collaboration, visibility, and growth in the local tech and business ecosystem.

## Overview

GenLink brings together key actors in the innovation space into one platform where users can:

- Discover opportunities and resources
- Share projects and initiatives
- Engage with communities and teams
- Access support and ecosystem programs

## Core Features

- User onboarding and profile management
- Challenge and opportunity discovery
- Project showcase and community engagement
- Team collaboration and public team discovery
- Notifications and support flows
- Admin and partner dashboards

## Tech Stack

### Frontend

- React + TypeScript
- Vite
- Tailwind CSS
- shadcn-ui

### Backend and Infrastructure

- Firebase (Auth, Firestore, Functions, Storage)
- TypeScript Cloud Functions
- Netlify and Firebase deployment configuration

## Repository Structure

- `src/`: React frontend application
- `functions/`: Firebase Cloud Functions (TypeScript)
- `public/`: Static assets and redirects

## Local Development

This is a private codebase. Access and environment configuration are managed internally by the GenLink team.

If you already have access, common commands are:

### Make commands

A `Makefile` wraps the common tasks. To see every command:

```bash
make help   # or just: make
```

Examples: `make install`, `make dev`, `make emulators` + `make dev-emulators`, `make check`, `make deploy`, `make deploy-functions`, `make logs`. Production deploys ask for confirmation (pass `YES=1` to skip).

### Landing page data sections

The landing page's data-driven sections (hero stats, partners, featured challenges and projects, recent winners) are off by default. Turn them on with `VITE_SHOW_LIVE_DATA=true` in `.env` locally, and with the `VITE_SHOW_LIVE_DATA` repository variable set to `true` for deployed builds.

### Frontend

```bash
npm ci
npm run dev
```

Other useful commands:

```bash
npm run lint
npm run build
npm run preview
```

### Functions

```bash
cd functions
npm ci
npm run build
npm run lint
```

## CI (GitHub Actions)

Workflow: `.github/workflows/ci.yml`

- Triggers on pushes and pull requests
- Installs dependencies for frontend and functions
- Runs lint and build for both codebases
- Enforces validation for each push and pull request
