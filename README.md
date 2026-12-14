# Sidiq E-Learning Platform

Platform e-learning full-stack untuk pesantren yang terintegrasi dengan **SIDIQ ERP** (SSO Launch, sinkronisasi direktori santri/guru & mata pelajaran, serta outbox sinkronisasi nilai dan sertifikat) dan tetap dapat dijalankan secara mandiri.

## Tech Stack

| Layer     | Teknologi                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------- |
| Frontend  | React 19 + TypeScript, Vite 8, Tailwind CSS v4 (tema Emerald SIDIQ + Light/Dark/System mode), Radix UI primitives (`Dialog`, `DropdownMenu`, `ScrollArea`, `Slot`), TanStack Query v5, Zustand, React Router v7, Oxlint, Vitest + Testing Library, Playwright E2E |
| Backend   | Hono + `@hono/zod-openapi` + Swagger UI, Drizzle ORM, Nodemailer, `pdf-lib` + `qrcode`, `busboy` streaming upload, `ioredis` (opsional) |
| Database  | PostgreSQL 15 (26 tabel di `backend/src/db/schema.ts`)                                                              |
| Integrasi | SIDIQ ERP S2S (HMAC-SHA256 webhook + outbox queue `sidiq_sync_queue` dengan worker periodik 60 detik)              |
| File      | Upload streaming ke disk lokal (`backend/uploads/`), served via `/uploads/*` dengan dukungan HTTP Range             |
| Auth      | JWT access token (15 mnt) + refresh token rotation (7 hari), bcrypt, Google OAuth (opsional), SIDIQ SSO Launch      |
| Infra & CI| Docker Compose (`db`, `redis`, `backend`, `frontend` Nginx), GitHub Actions CI (`.github/workflows/ci.yml`), skrip backup & load test (`scripts/`) |

## Struktur Proyek

```
├── .github/workflows/     # GitHub Actions CI (backend & frontend test + build)
├── backend/               # Hono API — src/routes/* (16 grup route), services/*, db/schema.ts (26 tabel)
│   ├── drizzle/           # Migrasi SQL & snapshot Drizzle
│   ├── scripts/           # Helper migrasi SQL manual (apply-migration.ts)
│   └── src/tests/         # Suite test Vitest (8 file)
├── frontend/              # React SPA — src/pages/*, components/*, layouts/, store/, hooks/
│   ├── e2e/               # End-to-end Playwright specs (8 file)
│   └── src/tests/         # Unit test Vitest + Testing Library (6 file)
├── implementation-plans/  # Dokumentasi arsitektur, skema DB, API, keamanan, dan fase implementasi (00–13)
├── scripts/               # Utilitas operasional (backup.sh, loadtest.mjs)
└── docker-compose.yml     # Orkestrasi db + redis + backend + frontend (Nginx)
```

Mulai dari [`implementation-plans/01-overview.md`](implementation-plans/01-overview.md), lalu baca `02`–`07` untuk detail desain. Status & kesiapan produksi tersedia di [`implementation-plans/00-INDEX.md`](implementation-plans/00-INDEX.md) dan [`implementation-plans/13-production.md`](implementation-plans/13-production.md).

## Fitur & Alur Utama

- **Student:** register/login (atau SSO SIDIQ) → browse katalog → enroll → belajar (video dengan resume & auto-complete, dokumen, teks, Zoom) → kuis → submit tugas → diskusi & pengumuman → pantau nilai & sertifikat digital (verifikasi QR/kode publik).
- **Teacher:** buat & kelola kursus (section + lesson, mapping mata pelajaran SIDIQ) → upload video/dokumen → susun kuis & tugas → kelola peserta → grade submission & ekspor gradebook CSV → kelola diskusi & pengumuman kelas.
- **Admin:** publish/unpublish/archive kursus, kelola user & kategori, lihat analytics dashboard, serta sinkronisasi direktori & antrean outbox SIDIQ ERP.
- **Integrasi SIDIQ ERP:** halaman `/sso/launch` untuk SSO ticket exchange dan endpoint `/api/v1/integrations/sidiq/*` (verifikasi SSO, pull direktori santri/guru & mata pelajaran, pemrosesan outbox nilai & sertifikat).

## Quick Start (Docker)

Prasyarat: Docker + Docker Compose.

```bash
# 1. Secrets untuk Docker Compose (WAJIB — compose menolak start jika kosong)
cp .env.example .env          # isi JWT_SECRET & JWT_REFRESH_SECRET (acak, min. 32 char)

# 2. Siapkan database backend
cd backend
cp .env.example .env          # sesuaikan DATABASE_URL & JWT_SECRET
npm install
npx drizzle-kit push          # buat skema (26 tabel)
npx tsx seed.ts               # data awal: user, kategori, kursus contoh

# 3. Jalankan semua service
cd ..
docker compose up --build -d
```

Akses layanan:

| Service   | URL                          |
| --------- | ---------------------------- |
| Frontend  | http://localhost:8080        |
| API       | http://localhost:3000/api/v1 |
| Swagger   | http://localhost:3000/ui     |

> **Catatan Docker:** `APP_URL` di compose diset ke `http://localhost:8080`. Jika deploy ke domain lain, sesuaikan `APP_URL` di `.env` root. Swagger (`/ui` dan `/doc`) otomatis nonaktif saat `NODE_ENV=production`.

## Development Lokal (tanpa Docker)

```bash
# Terminal 1 — database
# Jalankan PostgreSQL lokal dengan database "elearning" (user: user / password: password)

# Terminal 2 — backend (http://localhost:3000, hot reload)
cd backend
cp .env.example .env
npm install
npx drizzle-kit push          # atau: npx tsx scripts/apply-migration.ts drizzle/<file>.sql
npx tsx seed.ts               # sekali saja
npm run dev

# Terminal 3 — frontend (http://localhost:5174, proxy /api & /uploads → :3000)
cd frontend
npm install
npm run dev
```

## Akun Default (hasil seed)

| Role    | Email                          | Password      |
| ------- | ------------------------------ | ------------- |
| Admin   | admin@elearning.com            | password123   |
| Teacher | teacher@elearning.com          | password123   |
| Student | budi@student.com (dsb., 5 akun)| password123   |

## Testing & Quality Assurance

```bash
# Backend: typecheck (termasuk unused locals), build, & unit/integration test
cd backend
npx tsc --noEmit --noUnusedLocals
npm run build
npm test                       # Vitest (97 tests / 8 files)

# Frontend: lint, typecheck + build, & unit test
cd frontend
npm run lint                   # Oxlint
npm run build                  # tsc -b && vite build
npm test                       # Vitest + Testing Library (25 tests / 6 files)

# Frontend E2E (butuh stack berjalan di http://localhost:8080)
cd frontend
npx playwright test            # Playwright (8 spec files di frontend/e2e/)
```

## Konfigurasi & Keamanan

- Semua variabel environment backend terdokumentasi di [`backend/.env.example`](backend/.env.example), termasuk konfigurasi opsional untuk **SMTP** (dry-run ke console jika kosong), **Google OAuth**, **Redis**, dan **SIDIQ ERP** (`SIDIQ_API_URL`, `SIDIQ_SYNC_SECRET`).
- Password di-hash dengan `bcryptjs`; seluruh input divalidasi dengan `zod`.
- Rate limiting per IP (login 5/15 mnt, register 3/jam, forgot-password 3/jam, upload 10/mnt, API umum 100/mnt) menggunakan Redis jika `REDIS_URL` diset atau fallback in-memory.
- Refresh token rotation + invalidasi saat ganti/reset password maupun logout.
- Konten HTML user di-sanitize dengan DOMPurify di backend dan frontend.
- CORS dibatasi ke origin frontend (`APP_URL` + origin dev lokal), disertai header keamanan Nginx & `X-Content-Type-Options: nosniff`.

## Operasional & Produksi

Panduan lengkap produksi tersedia di [`implementation-plans/13-production.md`](implementation-plans/13-production.md). Utilitas yang tersedia:

```bash
# Backup database harian (retensi 7 hari)
./scripts/backup.sh

# Load test cepat
node scripts/loadtest.mjs
```

## Status Implementasi

- [x] **Fase 1 — Core Foundation**: skema DB, CRUD API kursus/section/lesson/enrollment, seed data, UI dasar.
- [x] **Fase 2 — Media & Assessment**: streaming upload disk lokal (`busboy`), `VideoPlayer` custom + resume + auto-complete 80%, quiz engine, assignment, email notifikasi.
- [x] **Fase 3 — Student Experience & Admin**: diskusi, pengumuman, notifikasi, sertifikat PDF + QR code, gradebook + ekspor CSV, manajemen user & panel admin.
- [x] **Fase 4 — Auth Lanjut, Analytics & Hardening**: refresh token rotation, Google OAuth, forgot/reset password, analytics admin, rate limiting, sanitasi XSS, body limit, security headers, CI workflow.
- [x] **Fase 5 — UI/UX Polish & Behaviour Fix**: perbaikan redirect `RequireRole`, dashboard admin/teacher/student dengan statistik real, navigasi role.
- [x] **Integrasi SIDIQ ERP**: migrasi `0003_sidiq_integration.sql`, SSO Launch (`/sso/launch`), S2S client HMAC-SHA256, sinkronisasi direktori user & mata pelajaran, serta outbox worker `sidiq_sync_queue`.
- [x] **Overhaul UI/UX SIDIQ ERP**: tema Emerald Green (Tailwind v4) + sinkronisasi `primaryColor` & `loginBackgroundUrl` dari SIDIQ, Light/Dark/System mode (`ThemeProvider`), collapsible sidebar + `AppShell`, `Header`, `PageHeader`, `AuthShell` ultra-minimal di `/` & `/login`, `AnnouncementWidget` real-time, serta komponen Radix UI (`Dialog`, `DropdownMenu`, `ScrollArea`).
- [x] **Verifikasi & Pembersihan Codebase**: pembersihan file boilerplate/obsolete, unused dependencies, dan unused locals; backend typecheck + build + **97/97 tests** lolos, frontend lint (0 error) + build + **25/25 tests** lolos.
