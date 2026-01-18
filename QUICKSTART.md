# 🚀 Quick Start - AutoXcommerce Backend

## 1. Setup Database (5 minutes)

```bash
# Navigate to backend
cd /Users/fahimtechverito/autoLeadGen/saas-platform/backend

# Create environment file
cat > .env << 'EOF'
DATABASE_URL="postgresql://postgres:password@localhost:5432/saas_platform?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:3001"
FRONTEND_URL="http://localhost:3001"
MAIN_DOMAIN="autoXcommerce.com"
EOF

# Run database migration
npx prisma migrate dev --name init

# Seed with sample data
npx prisma db seed
```

## 2. Start Server (1 minute)

```bash
npm run start:dev
```

**Server running at:**
- 🌐 API: http://localhost:3000/api  
- 📚 Swagger Docs: http://localhost:3000/api/docs

## 3. Test It! (2 minutes)

### A. Open Swagger UI
Visit: http://localhost:3000/api/docs

### B. Register New Tenant

**Endpoint:** `POST /api/auth/register`

```json
{
  "tenantName": "My Test Company",
  "subdomain": "testco",
  "email": "admin@testco.com",
  "password": "Test@123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+919876543210"
}
```

**Response:**
```json
{
  "message": "Tenant registered successfully",
  "tenant": {
    "id": "...",
    "name": "My Test Company",
    "subdomain": "testco"
  },
  "accessToken": "eyJhbG...",
  "refreshToken": "eyJhbG..."
}
```

### C. Login (Try Sample Tenants)

**Endpoint:** `POST /api/auth/login`

```json
{
  "email": "admin@zahera.com",
  "password": "Zahera@123"
}
```

### D. Create Product

**Endpoint:** `POST /api/products`  
**Auth:** Bearer {accessToken from login}

```json
{
  "name": "Test Product",
  "description": "This is a test",
  "price": 999900,
  "keywords": ["test", "sample"],
  "isActive": false
}
```

### E. Capture Lead (Public - No Auth!)

**Endpoint:** `POST /api/leads/capture?tenantId={tenant_id}`

```json
{
  "name": "Customer Name",
  "email": "customer@example.com",
  "phone": "+919876543210",
  "message": "I'm interested!"
}
```

## 4. View Database

```bash
npx prisma studio
```

Opens GUI at http://localhost:5555

---

## 📝 Sample Credentials (From Seed)

| Tenant | Email | Password | Plan | Subdomain |
|--------|-------|----------|------|-----------|
| Super Admin | admin@autoxcommerce.com | Admin@123 | - | - |
| Zahera | admin@zahera.com | Zahera@123 | Professional | zahera |
| TechMart | admin@techmart.com | Techmart@123 | Basic (Trial) | techmart |
| FreeStore | admin@freestore.com | Freestore@123 | Free | freestore |

---

## 🎯 Key Features to Test

### 1. Product Limit Enforcement
1. Login as FreeStore (Free plan = 5 product limit)
2. Create 5 products
3. Try to enable 6th product → Should get error with upgrade prompt!

### 2. Excel Bulk Import
1. Create Excel file with this format:
   | Product Name | SKU | Price | Category | Keywords |
   |--------------|-----|-------|----------|----------|
   | iPhone 16 | IP16 | 99999 | Electronics | iphone,apple |
   | Galaxy S24 | GS24 | 89999 | Electronics | samsung,android |

2. Use Swagger or Postman:
   - `POST /api/products/bulk-import`
   - Upload file
   - See import results!

### 3. Expired Subscription (Soft-Lock)
1. Manually update subscription in database:
   ```sql
   UPDATE "Subscription" 
   SET status = 'expired' 
   WHERE "tenantId" = '<tenant_id>';
   ```
2. Try to login → Dashboard blocked
3. Capture lead (public endpoint) → Still works!
4. Check hidden lead count → Non-zero!

---

## ⚡ Quick Commands

```bash
# Start dev server
npm run start:dev

# View database
npx prisma studio

# Reset database
npx prisma migrate reset

# Format code
npm run format

# Check for issues
npm run lint
```

---

## 🐛 Troubleshooting

**Port 3000 already in use:**
```bash
# Change PORT in .env or:
PORT=3001 npm run start:dev
```

**Database connection error:**
```bash
# Check PostgreSQL running:
pg_isready

# Or start with Docker:
docker run --name postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 -d postgres:14
```

**Migration errors:**
```bash
# Reset and try again:
npx prisma migrate reset
npx prisma migrate dev --name init
npx prisma db seed
```

---

**🎉 Your backend is ready! Start building the frontend next or test all features in Swagger!**
