# Vercel Deployment Guide

## Database Setup

Your production database on Vercel needs to be set up before products will appear.

### Step 1: Set up PostgreSQL Database

1. **Option A: Use Neon (Recommended - Free tier available)**
   - Go to https://neon.tech/
   - Sign up/login
   - Create a new project
   - Copy the connection string (it will look like: `postgresql://user:password@host/dbname?sslmode=require`)

2. **Option B: Use Supabase (Free tier available)**
   - Go to https://supabase.com/
   - Sign up/login
   - Create a new project
   - Go to Settings → Database
   - Copy the connection string

3. **Option C: Use Vercel Postgres**
   - In your Vercel project dashboard
   - Go to Storage → Create Database → Postgres
   - Copy the connection string

### Step 2: Add DATABASE_URL to Vercel

1. Go to your Vercel project dashboard
2. Go to **Settings** → **Environment Variables**
3. Add/update `DATABASE_URL` with your PostgreSQL connection string
4. Make sure it's set for **Production**, **Preview**, and **Development** environments

### Step 3: Run Database Migrations

You have two options:

#### Option A: Via Vercel Dashboard (Recommended)

1. Go to your Vercel project dashboard
2. Go to **Deployments** tab
3. Click on the latest deployment
4. Go to **Functions** tab
5. Open the terminal/console
6. Run:
   ```bash
   npx prisma migrate deploy
   ```

#### Option B: Via Local Terminal

1. Set your local `DATABASE_URL` to the production database temporarily:
   ```bash
   export DATABASE_URL="your_production_postgres_url"
   ```
2. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```
3. **Important:** Remove the production DATABASE_URL from your local environment after this!

### Step 4: Seed the Database

After migrations are complete, seed the database with initial data:

#### Option A: Via Vercel Dashboard Terminal

1. In Vercel dashboard → Deployments → Latest → Functions → Terminal
2. Run:
   ```bash
   npm run db:seed
   ```

#### Option B: Via Local Terminal (with production DATABASE_URL)

1. Temporarily set production DATABASE_URL:
   ```bash
   export DATABASE_URL="your_production_postgres_url"
   ```
2. Run seed:
   ```bash
   npm run db:seed
   ```
3. **Important:** Remove the production DATABASE_URL after seeding!

#### Option C: Create a One-Time API Endpoint (Less Secure)

You can create a temporary API endpoint to seed the database, but **delete it immediately after use**:

1. Create `app/api/admin/seed/route.ts`:
   ```typescript
   import { NextResponse } from 'next/server'
   import { exec } from 'child_process'
   import { promisify } from 'util'
   
   const execAsync = promisify(exec)
   
   export async function POST(request: Request) {
     // Add a secret token check here for security
     const authHeader = request.headers.get('authorization')
     if (authHeader !== `Bearer ${process.env.SEED_SECRET}`) {
       return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
     }
     
     try {
       await execAsync('npm run db:seed')
       return NextResponse.json({ success: true, message: 'Database seeded' })
     } catch (error) {
       return NextResponse.json({ error: 'Seeding failed', details: error }, { status: 500 })
     }
   }
   ```
2. Add `SEED_SECRET` to Vercel environment variables
3. Call: `POST https://your-domain.com/api/admin/seed` with header `Authorization: Bearer YOUR_SEED_SECRET`
4. **Delete the endpoint file immediately after use!**

### Step 5: Verify

1. Visit your deployed site
2. Go to `/products` page
3. You should see 12 products (roses, tulips, orchids, etc.)
4. Test accounts:
   - **Customer**: `customer@example.com` / `password123`
   - **Supplier**: `kenyaflowers@example.com` / `password123`
   - **Admin**: `admin@example.com` / `password123`

## Troubleshooting

### "No products showing"
- Check Vercel logs for database connection errors
- Verify `DATABASE_URL` is set correctly in Vercel
- Ensure migrations ran successfully
- Ensure seed script ran successfully

### "Database connection error"
- Verify your PostgreSQL connection string is correct
- Check if your database provider allows connections from Vercel's IPs
- Ensure SSL mode is set correctly (`?sslmode=require`)

### "Migration failed"
- Check if tables already exist (you might need to reset: `prisma migrate reset`)
- Verify schema matches your database provider
- Check Vercel build logs for detailed errors

## Quick Checklist

- [ ] PostgreSQL database created (Neon/Supabase/Vercel Postgres)
- [ ] `DATABASE_URL` added to Vercel environment variables
- [ ] Migrations run (`npx prisma migrate deploy`)
- [ ] Database seeded (`npm run db:seed`)
- [ ] Products visible on `/products` page
- [ ] Can log in with test accounts
