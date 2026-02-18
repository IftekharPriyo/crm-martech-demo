# Campaign-to-Customer CRM Demo

A demo-focused martech CRM built with Astro + React that simulates a realistic marketing → sales → attribution workflow using a JSON-backed mock API.

This project is designed to showcase demo engineering skills: building fast, realistic systems with strong UX, mock backends, and data storytelling.

---

## 🚀 Overview

This CRM simulates how marketing campaigns influence customer behavior and revenue:

Campaign → Contact Events → Deal Pipeline → Attribution Dashboard

The backend is powered by MSW (Mock Service Worker) with a local JSON database stored in localStorage. The UI is built with React islands inside Astro for fast page loads and interactive components.

---

## Getting Started

1. Install dependencies

```bash
pnpm install
```

2. Initialize MSW (first time only)

```bash
pnpm exec msw init public/
```

This creates:

`public/mockServiceWorker.js`

3. Run the dev server

```bash
pnpm dev
```

## 🧱 Tech Stack

- Astro (islands architecture)
- React + TypeScript
- TanStack React Query
- MUI (Material UI)
- Recharts (analytics charts)
- Framer Motion (animations)
- MSW (mock REST backend)
- Local JSON persistence via localStorage

---

## ✨ Core Features

### Contacts CRM

- Contact list with search
- Contact detail timeline
- Marketing event simulation
- Tagging + lifecycle stages
- Persistent demo data

### Deals Pipeline

- Kanban-style pipeline
- Stage analytics
- Deal → contact linking
- Automatic timeline events on stage changes

### Campaign Management

- Campaign list
- Create campaigns
- Budget tracking
- Channel tagging (email / ads / social)

### Attribution Dashboard

- Last-touch attribution model
- Revenue by campaign
- ROI calculation
- Analytics charts
- KPI summary

### Demo Controls

- Reset demo data
- Simulate marketing events
- Scenario-ready workflow
- Persistent local DB

### UI Polish

- Themed design system
- Skeleton loading states
- Toast notifications
- Subtle animations
- Responsive layout

---

## 🧠 Architecture

```
Astro Layout
   ↓
React Islands
   ↓
React Query
   ↓
MSW REST API
   ↓
Local JSON DB
```

The app behaves like a full SaaS CRM while running entirely in the browser.

No external backend required.

---

## 🧪 Demo Workflow

1. Create a campaign
2. Simulate campaign events for a contact
3. Move a deal to "Won"
4. Open Attribution dashboard
5. See revenue credited to the campaign

This mirrors real martech attribution pipelines.

---

## ▶️ Running the project

```bash
pnpm install
pnpm dev
```

Open:

```
http://localhost:4321
```

---

## 🎯 Why this project exists

This project demonstrates:

- Demo engineering skills
- Fast prototyping with realistic data
- UX-driven system design
- Mock backend architecture
- Analytics storytelling
- CRM workflow modeling

It is intentionally designed for interview demos and portfolio review.

---

## 🔮 Future ideas

- Multi-touch attribution models
- Drag & drop pipeline
- Campaign funnels
- AI lead scoring
- Real backend integration
- Authentication & permissions
