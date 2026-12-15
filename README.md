# Next.js Auth Starter Template

Full-stack authentication and admin dashboard starter template built with **Next.js 16**, **React 19**, **Better Auth**, **Drizzle ORM**, **PostgreSQL**, **Tailwind CSS v4**, and **shadcn/ui**.

---

## Features

- **Authentication (Better Auth)**
  - Email & Password sign up / sign in
  - Google OAuth integration
  - Email verification & forgot/reset password flow via Resend
  - Logout everywhere (revoke all active sessions)
- **Role-Based Access Control (`user_role` Enum)**
  - Roles: `user`, `admin`, `super_admin`
  - Dashboard (`/dashboard`) restricted to `admin` and `super_admin`
  - **Admin** can view and manage `user` accounts only
  - **Super Admin** can view and manage both `user` and `admin` accounts
- **Admin Dashboard**
  - Responsive collapsible sidebar (`AppSidebar`) & header (`SidebarTrigger`, theme toggle, user dropdown)
  - Live statistics cards (`Total Users`, `Verified Users`, `Unverified Users`, `New Users (7d)`)
  - `DataTableUser` with server-side pagination, sorting, search (name/email), multi-select filters (`Status`, `Role`), date range filter (`Joined At`), CSV export, and single/bulk delete
- **Profile Management (`/profile`)**
  - Account overview (`ProfileInformation`) & email verification alert
  - Avatar upload with **3MB max size** (`JPG`, `PNG`, `WebP`, `GIF`), instant preview, and removal
  - Update name, email, and password

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Authentication | Better Auth |
| Database & ORM | PostgreSQL, Drizzle ORM, Drizzle Kit |
| UI & Styling | Tailwind CSS v4, shadcn/ui, Radix UI, Tabler & Lucide Icons |
| Data Table & URL State | TanStack Table v8, `nuqs` |
| Validation & Forms | Zod v4, React Hook Form |
| Email | Resend |

---

## Prerequisites

- **Node.js** >= 20 or **Bun** >= 1.2
- **PostgreSQL** database

---

## Getting Started

### 1. Install Dependencies

```bash
bun install
# or
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://user:password@localhost:5432/your_database"

BETTER_AUTH_SECRET="your-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

RESEND_API_KEY="your-resend-api-key"
```

### 3. Push Database Schema

```bash
bunx drizzle-kit push
# or
npm run db:push
```

### 4. Seed Database (Optional)

```bash
bunx tsx --env-file=.env src/db/seed.ts
```

### 5. Run Development Server

```bash
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Role Access Matrix

| Role | `/profile` | `/dashboard` | Visible Users in `DataTableUser` |
| --- | :---: | :---: | --- |
| `user` | Yes | No (`403 Forbidden`) | - |
| `admin` | Yes | Yes | `user` only |
| `super_admin` | Yes | Yes | `user` & `admin` |

---

## API Endpoints

### `GET /api/user`
Fetch paginated, filtered, and sorted users based on the authenticated viewer's role (`admin` or `super_admin`).

**Query Parameters:**
- `userPage` (default: `1`)
- `userPerPage` (default: `10`)
- `userSort` (JSON array, e.g. `[{"id":"createdAt","desc":true}]`)
- `name` (search by name or email)
- `emailVerified` (comma-separated: `true,false`)
- `role` (comma-separated: `user,admin`)
- `createdAt` (comma-separated timestamps `[start,end]`)

### `DELETE /api/user`
Bulk delete users by ID (restricted to roles visible to the current `admin` / `super_admin`, excluding self).

```json
{
  "ids": ["user_id_1", "user_id_2"]
}
```

### `POST /api/profile/avatar`
Upload a profile avatar (`multipart/form-data` with field `file`).
- Allowed formats: `image/jpeg`, `image/png`, `image/webp`, `image/gif`
- Maximum file size: **3MB**
- Saves file under `public/uploads/avatars/` and updates `user.image` in PostgreSQL.

### `DELETE /api/profile/avatar`
Remove the current user's avatar file and set `user.image` to `null`.

---

## Scripts

| Script | Description |
| --- | --- |
| `dev` | Start Next.js development server |
| `build` | Build for production |
| `start` | Start production server |
| `lint` | Run ESLint |
| `db:generate` | Generate Drizzle migrations |
| `db:migrate` | Run Drizzle migrations |
| `db:push` | Push Drizzle schema to PostgreSQL |
| `db:studio` | Open Drizzle Studio |
| `db:seed` | Run database seed script |
