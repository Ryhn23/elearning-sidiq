# Frontend — Sidiq E-Learning Platform

React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + TanStack Query v5 + Zustand + React Router v7.

## Tech Stack

- **Framework:** React 19 + TypeScript (strict)
- **Build:** Vite 8 + `@vitejs/plugin-react`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`, konfigurasi CSS-first `@theme` di `src/index.css` dengan tema Emerald SIDIQ + Light/Dark/System mode via `ThemeProvider`)
- **Server state:** TanStack Query v5 (`@tanstack/react-query`)
- **Client state:** Zustand (`src/store/authStore.ts`)
- **Routing:** React Router v7 — lazy loading + guard (`RequireAuth`, `RequireRole`, `RoleDashboard`)
- **HTTP:** Axios (`src/lib/api.ts`) — interceptor auto-refresh JWT (single-flight)
- **UI kit:** Komponen custom & Radix UI primitives (`Dialog`, `DropdownMenu`, `ScrollArea`, `Slot`) di `src/components/ui/*` (`Badge`, `Button`, `Card`, `Dialog`, `DropdownMenu`, `Input`, `Pagination`, `Progress`, `RichTextEditor`, `ScrollArea`, `Select`, `Skeleton`, `Table`, `Textarea`, `Toast`)
- **Icons:** `lucide-react`
- **Date:** `dayjs`
- **Sanitasi HTML:** `dompurify`

Catatan: player video, editor kuis, dan rich text editor dikembangkan custom tanpa library eksternal berat.

## Scripts

- `npm run dev` — dev server Vite (`http://localhost:5174`)
- `npm run build` — `tsc -b && vite build`
- `npm run preview` — preview production build
- `npm run lint` — Oxlint
- `npm test` — unit tests (Vitest)
- `npx playwright test` — E2E browser tests (`e2e/`)

## Struktur

```
├── e2e/                     # Playwright E2E specs (8 file)
└── src/
    ├── main.tsx
    ├── App.tsx              # router + lazy loading + providers (ThemeProvider, QueryClient, Toast)
    ├── index.css            # Tailwind v4 + design tokens SIDIQ ERP
    ├── layouts/             # AdminLayout, TeacherLayout, StudentLayout (wrapper AppShell + Outlet)
    ├── pages/               # Landing, Login, Register, ForgotPassword, ResetPassword,
    │                        # GoogleCallback, SsoLaunch, CourseCatalog, CourseDetail, CoursePlayer,
    │                        # VerifyCertificate, Profile, NotFound, student/*, teacher/*, admin/*
    ├── components/
    │   ├── ui/              # design system & Radix primitives
    │   ├── shared/          # AnnouncementWidget
    │   ├── course/          # QuizWidget, VideoPlayer, AssignmentWidget, DiscussionPanel, AnnouncementPanel
    │   ├── course/editor/   # CurriculumBuilder, LessonEditorPanel, QuizBuilder, FileUploader
    │   ├── layout/          # AppShell, Header, Sidebar, PageHeader, NotificationBell, ThemeProvider, Footer
    │   └── auth/            # RequireAuth, RequireRole, RoleDashboard
    ├── lib/                 # api (axios+refresh), sanitize, utils, queryClient
    ├── store/               # authStore (Zustand)
    ├── hooks/               # useSession
    ├── tests/               # unit tests (Vitest + Testing Library, 6 file)
    └── types/               # tipe API
```

## Environment

- API base URL: `/api/v1` (di-proxy lewat Vite saat dev atau Nginx saat produksi ke backend).
- Tidak ada `.env` frontend yang di-commit; konfigurasi kredensial ada di `backend/.env`.

## QA

- Unit Test: **26/26 passed** (6 file di `src/tests/`, Vitest + Testing Library + jsdom)
- Typecheck & Build: `tsc -b && vite build` — bersih
- Lint: `oxlint` — 0 error
- E2E: Playwright (`e2e/` — 8 spec files, dijalankan terhadap stack Docker di `http://localhost:8080`)

## Dokumentasi Terkait

- Root project: [`../README.md`](../README.md)
- Backend & API: [`../backend/`](../backend/)
- Rencana implementasi: [`../implementation-plans/`](../implementation-plans/)
