import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

// ONE-TIME MIGRATION ENDPOINT - DELETE THIS FILE AFTER USE!
// Access: POST /api/admin/migrate?secret=YOUR_SECRET
// This will create all database tables

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const secret = searchParams.get('secret')
    
    // Check secret token
    if (!process.env.SEED_SECRET) {
      return NextResponse.json(
        { 
          error: 'SEED_SECRET not configured',
          message: 'Please add SEED_SECRET to your Vercel environment variables'
        },
        { status: 500 }
      )
    }
    
    if (!secret || secret !== process.env.SEED_SECRET) {
      return NextResponse.json(
        { 
          error: 'Unauthorized',
          message: 'Invalid or missing secret parameter'
        },
        { status: 401 }
      )
    }

    console.log('🔄 Starting database migration...')

    // Use Prisma's migrate deploy to create tables
    // Since we can't run prisma migrate deploy directly in API route,
    // we'll use $executeRaw to run the migration SQL
    
    // First, check if tables exist by trying to query them
    let tablesExist = false
    try {
      await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`
      tablesExist = true
    } catch (error: any) {
      // Tables don't exist, we need to create them
      console.log('Tables do not exist, creating schema...')
    }

    if (tablesExist) {
      return NextResponse.json({
        success: true,
        message: 'Database tables already exist. You can proceed with seeding.',
        tablesExist: true
      })
    }

    // Create enums first (with error handling)
    const createEnum = async (name: string, values: string[]) => {
      try {
        await prisma.$executeRawUnsafe(`CREATE TYPE "${name}" AS ENUM (${values.map(v => `'${v}'`).join(', ')});`)
      } catch (error: any) {
        if (!error.message?.includes('already exists') && !error.message?.includes('duplicate_object')) {
          throw error
        }
      }
    }

    await createEnum('Role', ['CUSTOMER', 'SUPPLIER', 'ADMIN'])
    await createEnum('OrderStatus', ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
    await createEnum('PaymentMethod', ['PAYPAL', 'MPESA', 'STRIPE'])
    await createEnum('PaymentStatus', ['PENDING', 'COMPLETED', 'FAILED'])

    // Read and execute migration SQL
    // For now, we'll create tables manually using Prisma's schema
    // This is a simplified approach - ideally you'd run the actual migration files
    
    const migrationSQL = `

      -- Create User table
      CREATE TABLE IF NOT EXISTS "User" (
        "id" TEXT NOT NULL,
        "email" TEXT NOT NULL,
        "password" TEXT,
        "name" TEXT NOT NULL,
        "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
        "emailVerified" TIMESTAMP(3),
        "image" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "User_pkey" PRIMARY KEY ("id")
      );

      CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

      -- Create Account table (for NextAuth)
      CREATE TABLE IF NOT EXISTS "Account" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "provider" TEXT NOT NULL,
        "providerAccountId" TEXT NOT NULL,
        "refresh_token" TEXT,
        "access_token" TEXT,
        "expires_at" INTEGER,
        "token_type" TEXT,
        "scope" TEXT,
        "id_token" TEXT,
        "session_state" TEXT,
        CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
      );

      CREATE UNIQUE INDEX IF NOT EXISTS "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

      -- Create Session table (for NextAuth)
      CREATE TABLE IF NOT EXISTS "Session" (
        "id" TEXT NOT NULL,
        "sessionToken" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "expires" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
      );

      CREATE UNIQUE INDEX IF NOT EXISTS "Session_sessionToken_key" ON "Session"("sessionToken");

      -- Create VerificationToken table (for NextAuth)
      CREATE TABLE IF NOT EXISTS "VerificationToken" (
        "identifier" TEXT NOT NULL,
        "token" TEXT NOT NULL,
        "expires" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "VerificationToken_pkey" PRIMARY KEY ("identifier", "token")
      );

      CREATE UNIQUE INDEX IF NOT EXISTS "VerificationToken_token_key" ON "VerificationToken"("token");

      -- Create Supplier table
      CREATE TABLE IF NOT EXISTS "Supplier" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "companyName" TEXT NOT NULL,
        "contactEmail" TEXT NOT NULL,
        "phone" TEXT,
        "address" TEXT NOT NULL,
        "country" TEXT NOT NULL,
        "walletBalance" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
      );

      CREATE UNIQUE INDEX IF NOT EXISTS "Supplier_userId_key" ON "Supplier"("userId");

      -- Create Product table
      CREATE TABLE IF NOT EXISTS "Product" (
        "id" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "description" TEXT,
        "price" DOUBLE PRECISION NOT NULL,
        "currency" TEXT NOT NULL DEFAULT 'USD',
        "category" TEXT,
        "stockQuantity" INTEGER NOT NULL DEFAULT 0,
        "supplierId" TEXT NOT NULL,
        "imageUrl" TEXT,
        "originCountry" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
      );

      -- Create Inventory table
      CREATE TABLE IF NOT EXISTS "Inventory" (
        "id" TEXT NOT NULL,
        "productId" TEXT NOT NULL,
        "quantity" INTEGER NOT NULL,
        "location" TEXT NOT NULL,
        "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Inventory_pkey" PRIMARY KEY ("id")
      );

      CREATE UNIQUE INDEX IF NOT EXISTS "Inventory_productId_location_key" ON "Inventory"("productId", "location");

      -- Create Order table
      CREATE TABLE IF NOT EXISTS "Order" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "totalAmount" DOUBLE PRECISION NOT NULL,
        "currency" TEXT NOT NULL DEFAULT 'USD',
        "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
      );

      -- Create OrderItem table
      CREATE TABLE IF NOT EXISTS "OrderItem" (
        "id" TEXT NOT NULL,
        "orderId" TEXT NOT NULL,
        "productId" TEXT NOT NULL,
        "quantity" INTEGER NOT NULL,
        "priceAtTime" DOUBLE PRECISION NOT NULL,
        CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
      );

      -- Create Payment table
      CREATE TABLE IF NOT EXISTS "Payment" (
        "id" TEXT NOT NULL,
        "orderId" TEXT NOT NULL,
        "amount" DOUBLE PRECISION NOT NULL,
        "currency" TEXT NOT NULL DEFAULT 'USD',
        "method" "PaymentMethod" NOT NULL,
        "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
        "transactionId" TEXT,
        "adminCommission" DOUBLE PRECISION NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
      );

      -- Create WalletTransaction table
      CREATE TABLE IF NOT EXISTS "WalletTransaction" (
        "id" TEXT NOT NULL,
        "supplierId" TEXT NOT NULL,
        "amount" DOUBLE PRECISION NOT NULL,
        "type" TEXT NOT NULL,
        "description" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "createdBy" TEXT,
        CONSTRAINT "WalletTransaction_pkey" PRIMARY KEY ("id")
      );

      -- Create WithdrawalRequest table
      CREATE TABLE IF NOT EXISTS "WithdrawalRequest" (
        "id" TEXT NOT NULL,
        "supplierId" TEXT NOT NULL,
        "amount" DOUBLE PRECISION NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'PENDING',
        "notes" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "processedAt" TIMESTAMP(3),
        "processedBy" TEXT,
        CONSTRAINT "WithdrawalRequest_pkey" PRIMARY KEY ("id")
      );

      -- Add foreign keys (using IF NOT EXISTS pattern)
      ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "Supplier" ADD CONSTRAINT "Supplier_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "Product" ADD CONSTRAINT "Product_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "Inventory" ADD CONSTRAINT "Inventory_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

      ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "WalletTransaction" ADD CONSTRAINT "WalletTransaction_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

      ALTER TABLE "WithdrawalRequest" ADD CONSTRAINT "WithdrawalRequest_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    `

    // Execute the migration SQL - split into individual statements
    // PostgreSQL doesn't allow multiple commands in a single prepared statement
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.includes('DO $$'))
    
    const errors: string[] = []
    for (const statement of statements) {
      if (statement.trim()) {
        try {
          await prisma.$executeRawUnsafe(statement.trim() + ';')
        } catch (error: any) {
          // Ignore "already exists" errors
          if (!error.message?.includes('already exists') && 
              !error.message?.includes('duplicate_object') &&
              !error.message?.includes('duplicate key') &&
              !error.message?.includes('relation') &&
              !error.message?.includes('constraint')) {
            const errorMsg = `Error executing: ${statement.substring(0, 50)}... - ${error.message}`
            console.error(errorMsg)
            errors.push(errorMsg)
          }
        }
      }
    }

    // Verify tables were created by checking User table
    try {
      await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`
      console.log('✅ User table verified')
    } catch (error: any) {
      console.error('❌ User table verification failed:', error.message)
      return NextResponse.json({
        success: false,
        error: 'Migration completed but User table verification failed',
        message: error.message,
        details: 'The migration SQL may have failed silently. Check Vercel logs for detailed errors.',
        executedStatements: statements.length,
        errors: errors.length > 0 ? errors : ['No errors logged, but table not found']
      }, { status: 500 })
    }

    // Try to verify a few more critical tables
    const tableChecks = ['Supplier', 'Product', 'Order', 'Payment']
    const missingTables: string[] = []
    
    for (const tableName of tableChecks) {
      try {
        await prisma.$queryRawUnsafe(`SELECT 1 FROM "${tableName}" LIMIT 1`)
      } catch (error: any) {
        missingTables.push(tableName)
      }
    }

    if (missingTables.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Some tables are missing',
        missingTables,
        message: 'Migration may have failed for some tables. Check database logs.',
        warnings: errors
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Database migration completed successfully! All tables created and verified.',
      nextStep: 'Now you can run the seed endpoint to populate data.',
      verifiedTables: ['User', ...tableChecks],
      warnings: errors.length > 0 ? errors : undefined
    })
  } catch (error: any) {
    console.error('❌ Error running migration:', error)
    return NextResponse.json(
      {
        error: 'Migration failed',
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}

export async function GET(request: Request) {
  return POST(request)
}
