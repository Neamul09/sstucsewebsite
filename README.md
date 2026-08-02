# 🏛️ SSTU CSE Department Portal

A comprehensive, modern web portal for the Department of Computer Science & Engineering at SSTU — built with **Next.js 16 (App Router)**, **NextAuth v5**, **Prisma 7**, and **Neon serverless PostgreSQL**.

The platform unifies notice boards, events, course materials, faculty directory, alumni network, and role-based operations (Admin / Teacher / CR / Student) into a single premium glassmorphic UI.

---

## 🎯 Project Impact: How & Who It Helps

### How It Helps
- **Centralized Information** — One verifiable source for all departmental notices, events, and materials; no more chasing WhatsApp groups or notice boards.
- **Academic Efficiency** — Streamlines classroom material uploads, attendance-ready roster, and assignment workflows for faculty and CRs.
- **Administrative Transparency** — Admin command center with real DB-driven metrics and role-aware user management.
- **Alumni Connectivity** — Searchable alumni directory with individual story pages to strengthen alumni↔student networking.

### Who It Helps
- **Students** — Real-time access to study materials, semester-grouped courses, and personalized dashboards.
- **Faculty** — Manage classroom resources, post notices, and maintain professional profiles.
- **Class Representatives (CRs)** — Coordinate section updates and assist faculty with operational tasks.
- **Administration** — Oversee roles, content, system settings, and overall portal health.
- **Alumni & Guests** — Prospective students explore the department; alumni stay connected.

---

## 🚀 Tech Stack

| Layer            | Technology                                                                      |
|------------------|----------------------------------------------------------------------------------|
| Framework        | Next.js **16.1.6** (App Router, Server Components, React 19)                      |
| Language         | TypeScript 5                                                                     |
| Styling          | Tailwind CSS v4 (`@theme` directive), Framer Motion, Lucide React                |
| Auth             | NextAuth.js v5 (beta.30) — Credentials provider + Prisma adapter + JWT sessions  |
| ORM              | Prisma 7 with `@prisma/adapter-neon` engine (serverless)                         |
| Database         | Neon PostgreSQL (pooler endpoint, WebSocket-compatible)                          |
| Validation       | Zod (single source of truth in `src/lib/validators.ts`)                          |
| Forms / UX       | react-hook-form, @hookform/resolvers, react-hot-toast                             |
| Calendar / Email | react-calendar, nodemailer                                                       |
| Utilities        | bcryptjs, date-fns, class-variance-authority, clsx, tailwind-merge                |

---

## ✨ Key Features

### 🌐 Public Portal (no auth required)
- Department branding, vision, and head-of-department message
- Faculty directory with detailed profiles
- Semester-grouped academics + course syllabi
- Filterable lecture notes / video materials hub
- Notice board with pinned + categorized notices
- Upcoming events with countdown and event detail pages
- Searchable alumni directory + individual alumni story pages
- Achievements showcase
- Contact form (server-side validation + email-ready integration)

### 🔐 Authentication
- Custom **credentials provider** with bcrypt password hashing
- **JWT-based sessions** with role propagation to the client
- Dynamic session synchronization across tabs
- Premium glassmorphic login & register pages

### 🛡️ Admin Control Panel (`/admin`)
- Real DB-backed metrics (users, courses, notices, events, alumni counts)
- **User role manager** (promote / demote / role assignment)
- CMS for notices, events, faculty, alumni, achievements
- Course CRUD (semester grouping, syllabus URL, credits)
- **System settings** singleton for department-level config (`/api/admin/settings`)
- Student roster (filtered by `role: STUDENT`, with `studentId` / batch / section / CGPA)

### 📊 Role-Based Dashboards
- **Student Dashboard** — profile, attendance placeholder, submissions
- **Teacher Dashboard** — course resources, notice authoring
- **CR Dashboard** — section coordination helpers
- **Admin Dashboard** — system-wide overview

### 🎓 Academic Tools
- **Materials**: type-aware (VIDEO / NOTES / LINK), per-course uploads
- **Notices**: pinned + categorized
- **Assignments / Submissions**: relational data model in place (`Assignment`, `Submission`)

---

## 🛠️ Setup & Installation

### 1. Clone & install

```bash
git clone <repository-url>
cd CSEdept
npm install
```

`npm install` runs `prisma generate` automatically via `postinstall`.

### 2. Configure environment

Copy `.env.example` to `.env` and fill in the values:

```env
# Neon (use the pooler endpoint for serverless / WebSocket)
DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require&channel_binding=require"

# NextAuth v5 (AUTH_SECRET is canonical, NEXTAUTH_SECRET is read as a fallback)
AUTH_SECRET="openssl rand -base64 32"
NEXTAUTH_SECRET="openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Prisma — generate, push, seed

```bash
npx prisma generate       # already runs on postinstall, but safe to repeat
npx prisma db push        # create / sync schema (use migrate dev for production migrations)
npm run db:seed           # seeds admin / teacher / CR / student / alumni / content
```

> The seed script runs with **`tsx`** (not `node`) because the Prisma Neon adapter uses ESM-style imports.

### 4. Run the dev server

```bash
npm run dev
# → http://localhost:3000
```

---

## 📜 Available Scripts

| Script             | Purpose                                            |
|--------------------|----------------------------------------------------|
| `npm run dev`      | Start the Next.js dev server                       |
| `npm run build`    | Production build (`next build`)                    |
| `npm run start`    | Start the production server                        |
| `npm run lint`     | ESLint check                                       |
| `npm run db:seed`  | Run `prisma/seed.ts` via tsx                       |
| `postinstall`      | Runs `prisma generate` automatically               |

---

## 🗂️ Project Structure

```
src/
├── app/
│   ├── (auth)/            # Login, register, auth-shell layout
│   ├── (public)/          # Public marketing pages (faculty, academics, alumni, ...)
│   ├── admin/             # Admin control panel + nested CMS pages
│   ├── api/               # Next.js Route Handlers (auth, contact, register, admin/*)
│   ├── dashboard/         # Role-based authenticated dashboard
│   ├── layout.tsx         # Root layout (Outfit font + Toaster)
│   └── globals.css        # Tailwind v4 @theme tokens + utilities
└── lib/
    ├── auth.ts            # NextAuth v5 config (Credentials + Prisma + JWT)
    ├── prisma.ts          # Singleton Prisma client (Neon adapter)
    ├── validators.ts      # Zod schemas (single source of truth)
    └── utils.ts           # cn(), date helpers, etc.
prisma/
├── schema.prisma          # Datasource + models + enums
└── seed.ts                # Dev seed (admin/teacher/CR/student/alumni/content)
```

---

## 🎨 Design Philosophy

The portal follows a **glassmorphism** aesthetic, utilizing:

- Subtle blurs + translucent cards (`glass-card`, `glass-elevated` utilities)
- Vibrant accents — **SST Teal** (`--color-sst-teal`) and **SST Blue** (`--color-sst-blue`)
- Dark-mode optimized for long study sessions
- Fully responsive (mobile ↔ desktop)
- Subtle motion via Framer Motion

---

## 🧰 Notable Engineering Decisions

- **NextAuth v5 with Credentials + JWT** — simpler than DB sessions for a serverless deployment; the `role` claim is propagated client-side.
- **Prisma 7 + Neon adapter** — required because Neon pooler endpoints use WebSockets; the adapter (`@prisma/adapter-neon`) replaces the legacy binary engine.
- **Singleton Prisma client** — `src/lib/prisma.ts` caches the instance in `globalThis` in dev to avoid exhausting the pool during hot-reload.
- **Zod everywhere** — every admin mutation goes through a Zod schema in `src/lib/validators.ts`; the API returns `400` on validation errors with the issue list.
- **Node runtime** — all API routes declare `export const runtime = "nodejs"` because bcrypt / nodemailer cannot run on the Edge runtime.
- **SystemSettings singleton** — pinned by `id: "global"` so admin config is one row.
- **Self-demotion guard** — `/api/admin/users PATCH` refuses to demote the currently signed-in admin.

---

## 🔐 Roles (Prisma `Role` enum)

| Role     | Capabilities                                                                  |
|----------|-------------------------------------------------------------------------------|
| `ADMIN`  | Full CMS, user role management, system settings                               |
| `TEACHER`| Profile management (TeacherProfile), can author notices / upload materials    |
| `CR`     | Class-rep helpers on top of student capabilities                              |
| `STUDENT`| View materials, submit assignments, personalized dashboard                    |
| `GUEST`  | Default role for unauthenticated / signed-in users without a claimed role     |

---

## 🛡️ Admin API Surface (all behind `auth()` + role check + Zod)

| Method / Path                   | Purpose                                  | Schema              |
|---------------------------------|------------------------------------------|---------------------|
| `GET /api/admin/users`          | List users (with student/teacher profile)| —                   |
| `PATCH /api/admin/users`        | Update user role (self-demotion guard)   | `RoleUpdateSchema`  |
| `GET /api/admin/notices`        | List notices                             | —                   |
| `POST /api/admin/notices`       | Create notice (`authorId` injected)      | `NoticeSchema`      |
| `DELETE /api/admin/notices`     | Delete notice by `?id=`                  | —                   |
| `GET /api/admin/events`         | List events                              | —                   |
| `POST /api/admin/events`        | Create event                             | `EventSchema`       |
| `DELETE /api/admin/events`      | Delete event by `?id=`                   | —                   |
| `GET /api/admin/faculty`        | List teachers + TeacherProfile           | —                   |
| `PATCH /api/admin/faculty`      | Update User + TeacherProfile (transaction)| `TeacherSchema`     |
| `GET /api/admin/alumni`         | List alumni                              | —                   |
| `POST /api/admin/alumni`        | Create alumni                            | `AlumniSchema`      |
| `PATCH /api/admin/alumni`       | Update alumni                            | `AlumniSchema.partial()` |
| `DELETE /api/admin/alumni`      | Delete alumni by `?id=`                  | —                   |
| `GET /api/admin/achievements`   | List achievements                        | —                   |
| `POST /api/admin/achievements`  | Create achievement                       | `AchievementSchema` |
| `DELETE /api/admin/achievements`| Delete achievement by `?id=`             | —                   |
| `GET /api/admin/courses`        | List courses                             | —                   |
| `POST /api/admin/courses`       | Create course                            | `CourseSchema`      |
| `PATCH /api/admin/courses`      | Update course                            | `CourseSchema.partial()` |
| `DELETE /api/admin/courses`     | Delete course by `?id=`                  | —                   |
| `GET /api/admin/settings`       | Read system settings (auto-upserts global)| —                   |
| `PATCH /api/admin/settings`     | Update system settings                   | `SettingsSchema`    |

Public APIs:
- `POST /api/register` — registration with `RegisterSchema`
- `POST /api/contact` — contact form submission with `ContactSchema`
- `GET /api/alumni`, `GET /api/alumni/[id]` — public alumni read APIs
- `GET|POST /api/assignments` — assignment authoring / listing

---

## 📜 License

Developed for the **SSTU CSE Department**. All rights reserved.
