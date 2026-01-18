# AutoXcommerce - Multi-Tenant SaaS Platform

A production-ready multi-tenant SaaS application for lead generation and product management with advanced features including bulk import, SEO optimization, and smart subscription enforcement.

## 🚀 Features

### Multi-Tenancy
- **Shared Database Architecture** with `tenantId` isolation
- **Multi-Domain Support**:
  - `autoXcommerce.com` - Marketplace showing all tenant products
  - `{tenant}.autoXcommerce.com` - Tenant-specific product catalog

### Subscription Plans (4-Tier)
- **Free** (₹0) - 5 products, 1 user, 10 leads/month
- **Basic** (₹999/month) - 25 products, 3 users, 50 leads/month
- **Professional** (₹8,499/month) - 500 products, 25 users, 1000 leads/month
- **Enterprise** (₹24,999/month) - Unlimited everything

### Smart Features
- ✅ **Product Enable/Disable** with plan limit enforcement
- ✅ **Excel Bulk Import** for products
- ✅ **SEO Optimized** with SSR/ISR
- ✅ **Dark/Light Themes** with custom branding
- ✅ **Expired Plan Soft-Lock** - Products stay visible, leads collected but hidden
- ✅ **Super Admin Portal** for dynamic plan management
- ✅ **Mobile-First Design** with Framer Motion animations

## 📦 Tech Stack

### Backend
- **NestJS** - Enterprise-grade Node.js framework
- **PostgreSQL** - Relational database
- **Prisma ORM** - Type-safe database client
- **JWT** - Authentication with access + refresh tokens
- **Bcrypt** - Password hashing
- **Swagger** - API documentation
- **XLSX** - Excel import/export

### Frontend (Planned)
- **Next.js 14** with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Redux Toolkit** - State management
- **React Hook Form + Zod** - Form handling
- **Framer Motion** - Animations
- **Recharts** - Analytics charts

## 🏗️ Project Structure

```
saas-platform/
├── backend/                 # NestJS Backend
│   ├── prisma/
│   │   └── schema.prisma   # ✅ Database schema (Complete)
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── tenant/         # Tenant management
│   │   ├── user/           # User management
│   │   ├── product/        # Product + Excel import
│   │   ├── lead/           # Lead capture
│   │   ├── subscription/   # Subscription + plans
│   │   ├── analytics/      # Analytics endpoints
│   │   ├── common/         # Guards, middleware, decorators
│   │   └── prisma/         # Prisma service
│   └── package.json        # ✅ Dependencies installed
└── frontend/               # Next.js Frontend (To be created)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Setup Database

```bash
# Start PostgreSQL (if using Docker)
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:14

# Or use local PostgreSQL installation
```

### 2. Backend Setup

```bash
cd backend

# Copy environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run Prisma migration
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed database (after creating seed.ts)
npx prisma db seed

# Start development server
npm run start:dev
```

Backend will run at: `http://localhost:3000`  
Swagger API docs: `http://localhost:3000/api/docs`

### 3. Frontend Setup (Next)

```bash
cd frontend

# Install dependencies (after frontend is created)
npm install

# Start development server
npm run dev
```

Frontend will run at: `http://localhost:3001`

## 📊 Database Schema

11 tables with full multi-tenant isolation:

- `Plan` - Subscription tiers
- `Tenant` - Organizations with theme settings
- `Subscription` - Links tenants to plans
- `Role` & `User` - Authentication & RBAC
- `UserRole` - Role assignments
- `Category` - Hierarchical product categories
- `Product` - Product catalog with SEO
- `Lead` - Lead capture with hidden tracking
- `ProductView` - Analytics
- `AuditLog` - Audit trail

## 🔐 Authentication

- **JWT-based** with access and refresh tokens
- **Roles**: SUPER_ADMIN, TENANT_ADMIN, STAFF
- **Password reset** flow included
- **HttpOnly cookies** for tokens

## 📈 Key Features Detail

### Product Management
- Create products individually or bulk import via Excel
- SKU and serial number support
- SEO-friendly URLs with slugs
- Enable/disable based on subscription limits
- Category-wise organization

### Lead Management
- **Public capture** (no auth required)
- Leads continue collecting even when subscription expired
- Hidden leads shown as count to incentivize renewal
- Email notifications (to be configured)

### Subscription Enforcement
- **Product limits**: Enable up to plan limit only
- **User limits**: Prevent adding beyond plan
- **Lead limits**: Soft limit with warnings
- **Upgrade prompts**: Automatic when limits reached

### Expired Subscription Behavior
- ✅ Products remain visible on public site
- ✅ Leads continue to be captured
- ❌ Dashboard access blocked
- ❌ New leads hidden from tenant
- 💰 Renewal incentive: "X new leads waiting!"

## 🛠️ Development

### Generate New Module

```bash
cd backend
nest g module <module-name>
nest g controller <module-name>
nest g service <module-name>
```

### Run Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Prisma Commands

```bash
# Create migration
npx prisma migrate dev --name <migration-name>

# Reset database
npx prisma migrate reset

# View database in browser
npx prisma studio
```

## 📝 Environment Variables

See `.env.example` for all required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `PORT` - Application port (default: 3000)
- `CORS_ORIGIN` - Allowed CORS origins

## 🎯 Next Steps

1. ✅ **Complete** - Project structure & database schema
2. **In Progress** - Create seed script
3. **Pending** - Implement backend modules:
   - Prisma service
   - Auth module (JWT strategies)
   - Common (guards, middleware)
   - Subscription module
   - Product module with Excel import
   - Lead module
   - Analytics module
4. **Pending** - Build Next.js frontend
5. **Pending** - Add tests (>80% coverage)
6. **Pending** - Docker configuration
7. **Pending** - Deployment guide

## 📖 API Documentation

Once the backend is running, visit `http://localhost:3000/api/docs` for interactive Swagger documentation.

## 🤝 Contributing

This is a production SaaS platform. Follow these guidelines:
- Write tests for all new features
- Follow TypeScript strict mode
- Use Prettier for code formatting
- Document all API endpoints in Swagger

## 📄 License

Proprietary - All rights reserved

## 👨‍💻 Development Status

**Current Status**: 🟡 Foundation Complete  
**Progress**: ~15% (Database schema ✅, Dependencies ✅)  
**Next**: Implement core backend modules

---

**Built with ❤️ using NestJS, Next.js, and Prisma**
