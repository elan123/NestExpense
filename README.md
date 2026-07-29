# NestExpense

> A beautiful, modern family expense management web app built with Next.js 15.

NestExpense lets a family create a shared **household workspace**, invite members via email, and collaboratively track monthly expenses with a real-time dashboard.

---

## Features

- 🔐 **Google OAuth** sign-in via Auth.js v5
- 🏠 **Household workspaces** — one shared expense ledger per family
- 📧 **Email invitations** with secure tokens (Resend)
- 💸 **Expense CRUD** with categories, dates, descriptions
- 🏷️ **Custom categories** with color-coded chips
- 👥 **Roles** — OWNER and MEMBER permissions
- 📊 **Dashboard** with summary cards, pie chart (category breakdown), bar chart (monthly trend), and recent activity feed
- 🔍 **Filters & pagination** — URL-based filter state on expenses (search, category, member, month)
- 📱 **Fully responsive** — mobile bottom nav, tablet, desktop sidebar
- 🎨 **Modern SaaS UI** — shadcn/ui, Tailwind, glassmorphism landing page
- 🌗 **Dark mode ready** (CSS variables)
- 🍞 **Toast notifications** with Sonner
- ⚡ **Server Components + Server Actions** for blazing performance

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 15](https://nextjs.org/) (App Router) |
| Language | TypeScript |
| Styling | [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) |
| Auth | [Auth.js v5](https://authjs.dev/) (Google provider) |
| Database | PostgreSQL (Neon) + [Prisma ORM](https://www.prisma.io/) |
| Forms | React Hook Form + Zod |
| Charts | [Recharts](https://recharts.org/) |
| Email | [Resend](https://resend.com/) + react-email |
| Toasts | [Sonner](https://sonner.emilkowal.ski/) |
| Hosting | [Vercel](https://vercel.com/) |

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/sign-in/         Google OAuth page
│   ├── (app)/                  Protected route group
│   │   ├── dashboard/          Main dashboard
│   │   ├── expenses/           Expense table with filters
│   │   ├── categories/         Category management
│   │   ├── members/            Member + invite management
│   │   ├── settings/           Household + danger zone
│   │   └── onboarding/         Create household (first login)
│   ├── invite/[token]/         Public invitation accept
│   ├── api/auth/[...nextauth]/ Auth.js handler
│   └── page.tsx                Landing page
├── auth.ts                     Auth.js v5 config
├── middleware.ts               Route protection + onboarding redirect
├── actions/                    Server Actions
├── components/
│   ├── ui/                     shadcn/ui primitives
│   ├── layout/                 Sidebar, topbar, providers
│   ├── landing/                Hero, features, CTA
│   ├── dashboard/              Charts, summary cards
│   ├── expenses/               Form, table, filters
│   ├── categories/             Form, list
│   ├── members/                Members list, invite form
│   └── settings/               Settings forms
├── lib/
│   ├── prisma.ts               Prisma singleton
│   ├── auth-utils.ts           requireAuth, requireHouseholdMember
│   ├── mail.ts                 Resend integration
│   ├── utils.ts                cn(), formatCurrency, formatDate
│   └── validators/             Zod schemas
├── emails/                     react-email templates
└── types/                      Type augmentation for next-auth
```

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in:

- `DATABASE_URL` and `DIRECT_URL` from [Neon](https://neon.tech)
- `AUTH_SECRET` — generate with `openssl rand -base64 32`
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` from [Google Cloud Console](https://console.cloud.google.com)
- `RESEND_API_KEY` from [Resend](https://resend.com)

### 3. Run migrations

```bash
npx prisma migrate dev --name init
```

### 4. (Optional) Seed demo data

```bash
npm run db:seed
```

### 5. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deployment to Vercel

### 1. Create a Neon PostgreSQL database

1. Go to [neon.tech](https://neon.tech) → New Project
2. Copy the **pooled** connection string (with `pgbouncer=true`) → `DATABASE_URL`
3. Copy the **direct** connection string (no pgbouncer) → `DIRECT_URL`

### 2. Set up Google OAuth

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → Create OAuth 2.0 Client
2. Authorized redirect URI: `https://your-app.vercel.app/api/auth/callback/google`
3. Copy Client ID and Secret

### 3. Set up Resend

1. Sign up at [resend.com](https://resend.com)
2. Add and verify a sending domain (or use `onboarding@resend.dev` for testing)
3. Create an API key

### 4. Deploy to Vercel

Connect the repo to Vercel via the dashboard, then add the following env vars:

```
DATABASE_URL
DIRECT_URL
AUTH_SECRET
AUTH_GOOGLE_ID
AUTH_GOOGLE_SECRET
AUTH_TRUST_HOST=true
RESEND_API_KEY
RESEND_FROM_EMAIL
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

The `build` script automatically runs `prisma migrate deploy` against `DIRECT_URL` on each deploy.

---

## Architecture Notes

### Auth flow

`src/auth.ts` — the `session` callback enriches the session with `householdId` and `role` so middleware can redirect without hitting the DB.

### Onboarding

New users are redirected to `/onboarding` by middleware. Creating a household:

1. Wraps in a Prisma transaction
2. Creates `Household` + `HouseholdMember (OWNER)` + 8 default categories
3. Redirects to `/dashboard`

### Permissions

- Any member can **add/edit** expenses
- Only the **creator or OWNER** can delete an expense
- Only **OWNER** can invite, remove members, rename or delete the household
- Members can leave; only OWNER can delete

### Filter state

The expenses page uses URL search params (`?search=&categoryId=&memberId=&month=&page=`) as the source of truth. The Server Component reads params and queries the DB; Client Components push URL changes via `useRouter`. No client state library needed.

### Decimals

Prisma `Decimal` is converted to `Number` in Server Components before being passed to Client (Recharts) components.

---

## Scripts

| Command | Action |
|---------|--------|
| `npm run dev` | Start dev server |
| `npm run build` | Generate Prisma client, run migrations, build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Create new migration in development |
| `npm run db:push` | Push schema (no migration) |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:seed` | Seed demo data |

---

## License

MIT
