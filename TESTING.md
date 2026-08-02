# 🧪 TESTING.md — SSTU CSE Department Website

> **Pre-requisite:** Node.js 18+, npm, and an active Neon PostgreSQL connection (the `.env` file is already configured with `DATABASE_URL`).

---

## 🚀 Quick Start (3 commands)

```bash
# 1. Install dependencies (only first time)
npm install

# 2. Push schema + seed SSTU CSE content into Neon
npx prisma db push
npx tsx prisma/seed.ts

# 3. Start the dev server
npm run dev
```

Open **http://localhost:3000** in your browser.

> **Default admin login** → `admin@sstu.edu` / `password123`
> (Promote yourself to admin any time via `/make-admin` while logged in.)

---

## ✅ Public Pages Checklist

Walk through each route. Every page should render without 404/500 errors.

| # | Route | What to verify |
|---|-------|----------------|
| 1 | `/` | Hero carousel, pinned news on top, "Programs at a glance", latest notices/events, glassmorphic CTAs |
| 2 | `/about` | Vision/Mission cards render from DB; Chairman's message block; History paragraphs split on `\n\n`; Quick links work |
| 3 | `/programs` | UG (B.Sc. Engg. CSE) and PG (M.Sc. Engg. CSE) sections visible with duration + credits + highlights |
| 4 | `/research/areas` | 6 colored cards with lucide icons (Atom, Brain, ShieldCheck, Database, Network, Code2) |
| 5 | `/news` | 5 articles, pinned ones floated to top with badge |
| 6 | `/news/[slug]` | Click any news card → detail page with image, summary, body |
| 7 | `/faculty` | Faculty grid with designation + email |
| 8 | `/notices` | Notices list with date + pinned indicator |
| 9 | `/events` | Event cards |
| 10 | `/achievements` | Achievement entries |
| 11 | `/alumni` | Alumni directory; click any alumnus → `/alumni/[id]` story page |
| 12 | `/contact` | Contact form (submits to `/api/contact`) |
| 13 | `/materials` | Semester-grouped course materials (login-gated download) |
| 14 | `/academics` | Academic programs + curriculum overview |
| 15 | `/student` | Student life / clubs / section info |

### Navbar (BUET order)
Hover over the top nav — links should appear in this exact order:
**Home · About · Programs · Faculty · Research · Notices · Events · Achievements · Alumni · Contact** + **Computer Clubs** button on the right.

Resize the browser to ≤768 px → mobile drawer should slide in with all 11 items + a close button.

### Footer
Scroll to the bottom — verify the **4-column** layout:
- **Brand** (col-span-2): logo, dept name, tagline, phone, address, social icons (FB / LinkedIn / YouTube)
- **About**: About, Vision, History, Chairman, Contact
- **Academics**: Programs, UG, PG, Faculty, Materials
- **Research**: Areas, Publications, Achievements, Events, News
- **Community**: Notices, Alumni, Student, Admin, Register

---

## 🔐 Admin Panel Checklist

Login at `/login` with `admin@sstu.edu` / `password123`, then visit `/admin`.

### Dashboard
- `/admin` — stats cards show non-zero counts (programs, research areas, news).
- Quick-tools grid lists: **Programs Manager**, **Research Areas**, **Department News**, plus all existing tools (Notices, Events, Faculty, Alumni, Achievements, Users, Settings, Gallery, Research, Academics, Students).

### Programs Manager → `/admin/programs`
- Click **+ New Program** → fill the form → **Save** → row appears.
- Click **Edit** → change a field → **Save** → row updates.
- Click **Delete** → confirm → row disappears.
- Toggle **Published** and confirm the row vanishes/appears on `/programs`.

### Research Areas → `/admin/research-areas`
- Create a new area with icon `Atom` + accent color `#14b8a6`.
- Leave slug blank → app auto-slugifies the name.
- Save → confirm new card on `/research/areas`.

### Department News → `/admin/news`
- Create a news item with category `RESEARCH`.
- Mark it **Pinned** → verify it floats to top on `/news`.
- Edit body, save, confirm detail page at `/news/[slug]` reflects the change.

### Other Admin Pages (sanity)
- `/admin/notices` — CRUD works.
- `/admin/events` — CRUD works.
- `/admin/faculty` — CRUD works.
- `/admin/users` — role manager works.
- `/admin/settings` — edits persist into About + Footer.

---

## 🧯 Troubleshooting

### Dev server exits with code 143
That was a SIGTERM (likely from closing the previous terminal). Start a fresh session:
```bash
npm run dev
```
If port 3000 is busy, kill it first:
```bash
lsof -ti:3000 | xargs kill -9
```

### `prisma db push` fails with "Environment variable not found: DATABASE_URL"
Run from the project root (where `.env` lives):
```bash
cd /home/bright_/Desktop/CSEdept
npx prisma db push
```

### Seed throws "Unique constraint failed" on News slugs
The DB was previously seeded. Drop the news rows first:
```bash
npx prisma db execute --schema prisma/schema.prisma --stdin <<< "TRUNCATE \"News\" CASCADE;"
npx tsx prisma/seed.ts
```

### Pages render but content is empty
The seed never ran. Re-run:
```bash
npx tsx prisma/seed.ts
```

### Login redirect loops
Clear cookies for `localhost:3000` and try `/login` again.

---

## 📋 Production Build (optional sanity)

```bash
npm run build
npm start
```
No TypeScript errors should appear. If they do, they're usually:
- `prisma` imported as default → must be `import { prisma } from "@/lib/prisma"`
- `params` typed as plain object → in Next 16 it's `Promise<{ slug: string }>`

---

## 🎯 Definition of Done

- [ ] All 15 public pages return 200 OK.
- [ ] Navbar shows 10 links in BUET order + Computer Clubs button.
- [ ] Footer shows 4-column layout with contact + social.
- [ ] `/about` renders vision, mission, chairman, history from DB.
- [ ] `/programs` lists UG + PG with 152 / 36 credits.
- [ ] `/research/areas` shows 6 colored icon cards.
- [ ] `/news` shows 5 articles, pinned ones on top.
- [ ] Admin can create / edit / delete program, research area, and news.
- [ ] Production build (`npm run build`) completes without errors.

If everything checks out, the SSTU CSE portal is ready to demo. 🎉