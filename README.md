# Construction Company PWA - نظام إدارة المواقع

A production-ready, mobile-first Progressive Web App for construction companies to manage:
- Daily workforce per site
- Tools/equipment inventory per site  
- Transfers of tools between sites

**Primary users:** Older, low-tech staff, so UX is extremely simple with big buttons, minimal typing, and few screens.

**Language:** Arabic UI (RTL), English codebase and comments.

## Features

### Core Features
- 🔐 **Secure Authentication** - PIN-based login with brute-force protection
- 📍 **Site Selection** - Mandatory site selection on each app open
- 👷 **Daily Workforce** - Simple +/- counters for workers and craftsmen
- 🔧 **Tools Inventory** - View and search equipment stock per site
- 🔄 **Transfers** - Send and receive tools between sites with 2-step confirmation
- 📊 **Admin Dashboard** - KPIs, reports, and analytics (desktop-friendly)

### PWA Features
- 📱 Installable on mobile devices
- 🔌 Offline-friendly with service worker caching
- 🌙 Dark theme optimized for construction sites
- 👆 Big touch targets for easy use

## Tech Stack

### Backend
- Node.js + Express (TypeScript)
- PostgreSQL database
- Prisma ORM with migrations
- Zod validation
- HttpOnly session cookies
- Rate limiting and brute-force protection

### Frontend
- Next.js 15 App Router (TypeScript)
- Vanilla CSS with RTL support
- PWA with service worker
- Mobile-first responsive design

## Project Structure

\\\
ConstructionPWA/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.ts          # Seed script
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, error handling
│   │   ├── types/           # TypeScript types
│   │   ├── db.ts            # Prisma client
│   │   └── index.ts         # Express app
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── manifest.json    # PWA manifest
│   │   └── sw.js            # Service worker
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # React components
│   │   ├── contexts/        # Auth context
│   │   └── lib/             # API client
│   └── package.json
├── docker-compose.yml       # PostgreSQL container
└── README.md
\\\

## Quick Start

### Prerequisites
- Node.js 18+
- Docker (for PostgreSQL) or PostgreSQL installed locally

### 1. Start PostgreSQL

Using Docker:
\\\ash
docker-compose up -d
\\\

Or use your own PostgreSQL instance.

### 2. Setup Backend

\\\ash
cd backend

# Install dependencies
npm install

# Copy env file
cp .env.example .env

# Edit .env with your database URL if needed

# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed the database
npm run db:seed

# Start dev server
npm run dev
\\\

Backend runs on http://localhost:3001

### 3. Setup Frontend

\\\ash
cd frontend

# Install dependencies
npm install

# Copy env file
cp .env.example .env.local

# Start dev server
npm run dev
\\\

Frontend runs on http://localhost:3000

## Test Accounts

After seeding:

| Username | PIN  | Role |
|----------|------|------|
| admin    | 1234 | Admin (all sites) |
| manager1 | 0000 | Site Manager (2 sites) |

## API Endpoints

### Authentication
- \POST /api/auth/login\ - Login with username + PIN
- \POST /api/auth/logout\ - Logout
- \GET /api/auth/me\ - Get current user
- \POST /api/auth/set-site\ - Set active site for session

### Sites
- \GET /api/sites\ - Get user's assigned sites
- \GET /api/sites/:id\ - Get site details

### Workforce
- \GET /api/workforce/today?siteId=\ - Get today's entry
- \POST /api/workforce\ - Create/update workforce entry
- \PUT /api/workforce/:id\ - Update entry

### Tools
- \GET /api/tools\ - List tools (with search)
- \GET /api/tools/stock?siteId=\ - Get site stock
- \GET /api/tools/code/:code\ - Get tool by code

### Transfers
- \GET /api/transfers/incoming?siteId=\ - Pending incoming
- \GET /api/transfers/outgoing?siteId=\ - Outgoing transfers
- \POST /api/transfers\ - Create transfer
- \POST /api/transfers/:id/receive\ - Receive transfer

### Dashboard (Admin only)
- \GET /api/dashboard/kpis\ - Get KPI summary
- \GET /api/dashboard/workforce\ - Workforce report
- \GET /api/dashboard/stock\ - All site stocks
- \GET /api/dashboard/transfers\ - Transfer history

## Database Schema

### Tables
- **users** - Staff accounts with PIN auth
- **sites** - Construction sites
- **user_sites** - User-site assignments
- **workforce_entries** - Daily workforce counts (unique per site+date)
- **tools** - Equipment catalog
- **site_tool_stocks** - Quantity per site
- **transfers** - Transfer records
- **transfer_items** - Items in each transfer
- **sessions** - HttpOnly session storage

### Key Constraints
- Unique(workforce_entries.site_id, entry_date)
- Unique(tools.code)
- Unique(site_tool_stocks.site_id, tool_id)

## Security Features

- HttpOnly session cookies (not localStorage JWT)
- Rate limiting on login (10 attempts / 15 min)
- Account lockout after 5 failed PIN attempts
- Progressive lockout duration (5, 10, 20, 40, 60 min)
- Server-side site access authorization
- CORS configured for frontend origin
- Security headers (X-Frame-Options, etc.)
- Input validation with Zod

## Production Deployment

### Backend
\\\ash
cd backend
npm run build
NODE_ENV=production npm start
\\\

Environment variables for production:
- \DATABASE_URL\ - Production PostgreSQL URL
- \COOKIE_SECRET\ - Strong random secret
- \FRONTEND_URL\ - Production frontend URL
- \NODE_ENV=production\

### Frontend
\\\ash
cd frontend
npm run build
npm start
\\\

Environment variables:
- \NEXT_PUBLIC_API_URL\ - Production API URL

## PWA Installation

On mobile devices:
1. Open the app in Chrome/Safari
2. Tap \"Add to Home Screen\" from the browser menu
3. The app will be installed as a standalone app

## Arabic Labels Reference

| English | Arabic |
|---------|--------|
| Login | تسجيل الدخول |
| Logout | خروج |
| Select Site | اختار الموقع |
| Change Site | تغيير الموقع |
| Workers | عمال |
| Craftsmen | حرفيين |
| Save | حفظ |
| Edit | تعديل |
| Back | رجوع |
| Tools | المعدات |
| Transfers | التحويلات |
| Send | إرسال |
| Receive | استلام |
| Dashboard | لوحة التحكم |

## License

MIT
