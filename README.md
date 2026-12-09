# HireBoard

A job board built with Next.js (App Router) to learn routing, server and client components, rendering strategies, route handlers, server actions, TanStack Query, Zustand and role-based access control (RBAC).

Companies post jobs, candidates search and apply, and admins manage everything.

---

## Tech Stack

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- **TanStack Query** for client-side data fetching and caching
- **Zustand** (with `persist`) for client state
- **JSON files** as a fake database (read/write with Node `fs`)
- **Cookie-based sessions** for auth

---

## Roles (RBAC)

| Role | Permissions |
|---|---|
| **Candidate** | Browse and search jobs, save jobs, apply, view own applications |
| **Recruiter** | Create, edit and delete **own** jobs, view applicants for own jobs, update application status |
| **Admin** | Everything, plus manage users and delete any job |

Rules:

- Every permission is enforced **on the server** (route handlers, server actions). The UI only hides buttons.
- Not logged in → **401 Unauthorized**
- Logged in but wrong role or not the owner → **403 Forbidden**

---

## Data

```
data/
  users.json          # id, name, email, password, role
  jobs.json           # id, title, company, location, type, skills, recruiterId, createdAt
  applications.json   # id, jobId, candidateId, status, appliedAt
```

- `type`: `"remote" | "onsite" | "hybrid"`
- `role`: `"candidate" | "recruiter" | "admin"`
- `status`: `"applied" | "shortlisted" | "rejected" | "hired"`

> JSON files work for local learning only. A real deployment would use a database.

### Test users

| Email | Password | Role |
|---|---|---|
| admin@hireboard.dev | admin123 | admin |
| recruiter@hireboard.dev | recruiter123 | recruiter |
| candidate@hireboard.dev | candidate123 | candidate |

---

## API Routes

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Validate credentials, set session cookie |
| POST | `/api/auth/logout` | Logged in | Clear session cookie |
| GET | `/api/jobs?q=&type=` | Public | List jobs with search and filter |
| GET | `/api/jobs/[id]` | Public | Get one job |
| POST | `/api/jobs` | Recruiter, Admin | Create a job |
| PUT | `/api/jobs/[id]` | Owner recruiter, Admin | Update a job |
| DELETE | `/api/jobs/[id]` | Owner recruiter, Admin | Delete a job |
| POST | `/api/jobs/[id]/apply` | Candidate | Apply to a job |
| GET | `/api/applications` | Candidate, Recruiter | Candidate: own applications. Recruiter: applications for own jobs |
| PATCH | `/api/applications/[id]` | Owner recruiter, Admin | Update application status |
| GET | `/api/users` | Admin | List all users |

---

## Pages

| Route | Access | Rendering |
|---|---|---|
| `/` | Public | SSG |
| `/jobs` | Public | ISR (revalidate 60s) + client search |
| `/jobs/[id]` | Public | ISR + on-demand `revalidatePath` |
| `/login` | Public | Static |
| `/saved` | Candidate | Client (Zustand) |
| `/applications` | Candidate | SSR (reads cookies) |
| `/dashboard` | Recruiter | SSR |
| `/dashboard/jobs/new` | Recruiter | Server action form |
| `/dashboard/jobs/[id]/edit` | Owner recruiter | Server action form |
| `/admin/users` | Admin | SSR |

---

## Folder Structure

```
app/
  layout.tsx
  page.tsx
  providers.tsx            # QueryClientProvider ("use client")
  loading.tsx
  error.tsx
  not-found.tsx
  (auth)/
    login/page.tsx
  (main)/
    jobs/
      page.tsx
      [id]/page.tsx
    saved/page.tsx
    applications/page.tsx
  dashboard/
    page.tsx
    jobs/
      new/page.tsx
      [id]/edit/page.tsx
  admin/
    users/page.tsx
  api/
    auth/
      login/route.ts
      logout/route.ts
    jobs/
      route.ts
      [id]/
        route.ts
        apply/route.ts
    applications/
      route.ts
      [id]/route.ts
    users/route.ts
components/
lib/
  db.ts                    # read/write JSON helpers ("server-only")
  auth.ts                  # getCurrentUser, requireRole ("server-only")
store/
  useSavedJobs.ts          # Zustand + persist
data/
  users.json
  jobs.json
  applications.json
proxy.ts                   # route protection (middleware.ts before Next 16)
```

---

## Build Phases

- [ ] **Phase 1: Basics.** JSON data, `GET /api/jobs` and `/api/jobs/[id]`, list and detail pages
  - Route handlers, dynamic segments, `await params`, server fetch, ISR, `notFound()`
- [ ] **Phase 2: Search and filter.** Debounced search box and type filter
  - TanStack Query, query keys, debounce, `searchParams`, loading and empty states
- [ ] **Phase 3: Auth.** Login and logout with a cookie session
  - Cookies, server actions, `redirect`, clearing caches on logout
- [ ] **Phase 4: RBAC.** Protect pages and APIs by role
  - `proxy.ts`, role checks in route handlers and actions, 401 vs 403
- [ ] **Phase 5: Recruiter features.** Create, edit and delete own jobs
  - Mutations, ownership checks, `revalidatePath`, `invalidateQueries`
- [ ] **Phase 6: Candidate features.** Save jobs, apply, application status
  - Zustand + persist, hydration mismatch fix, `useMutation`
- [ ] **Phase 7: Polish.** Loading/error states, performance, metadata
  - `loading.tsx`, `error.tsx`, `next/image`, `next/font`, `dynamic()`, `generateMetadata`

---

## Getting Started

```bash
npx create-next-app@latest hireboard
cd hireboard
npm install @tanstack/react-query zustand
npm run dev
```

Open http://localhost:3000.

---

## Key Concepts (notes)

- **Server Components** are the default. They run only on the server, so their code never reaches the browser.
- **`"use client"`** ships the component's JS to the browser and hydrates it. It is still server-rendered first.
- **SSG / ISR / SSR / CSR** are controlled with `fetch` cache options and `revalidate`. `cookies()` and `searchParams` make a route dynamic.
- **Server data** goes in Server Components or TanStack Query. **Client state** goes in Zustand.
- **Never mutate state.** Create new arrays and objects so React and Zustand detect the change.
- **Logout** deletes the server session and cookie, then clears the TanStack cache and Zustand stores.
- **Never put per-user data in the shared server cache.**
