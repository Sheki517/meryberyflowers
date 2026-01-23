# Local Development Setup

## Database Configuration

**Important:** The Prisma schema is configured for PostgreSQL (production). For local SQLite development:

### Option 1: Use SQLite Locally (Current Setup)

1. **Temporarily change schema provider:**
   - Edit `prisma/schema.prisma`
   - Change `provider = "postgresql"` to `provider = "sqlite"`
   - Run: `npx prisma generate && npx prisma db push`
   - Run: `npm run db:seed`

2. **Before deploying to production:**
   - Change back to `provider = "postgresql"` in `prisma/schema.prisma`
   - Commit and push

### Option 2: Use PostgreSQL Locally (Recommended)

1. Set up a local PostgreSQL database or use Neon free tier
2. Update `.env.local`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/meryberyflowers"
   ```
3. Run migrations and seed:
   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```

## Current Local Setup

- **Database:** SQLite (`file:./prisma/dev.db`)
- **Schema Provider:** PostgreSQL (needs to be changed to SQLite for local)
- **Products:** 12 products seeded
- **Users:** 6 users (1 admin, 4 suppliers, 1 customer)

## Test Accounts

- **Customer:** `customer@example.com` / `password123`
- **Supplier:** `kenyaflowers@example.com` / `password123`
- **Admin:** `admin@example.com` / `password123`

## Running Locally

```bash
npm run dev
```

Visit: http://localhost:3000
