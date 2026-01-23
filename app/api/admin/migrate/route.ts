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

    // Check DATABASE_URL before proceeding
    const dbUrl = process.env.DATABASE_URL
    if (!dbUrl) {
      return NextResponse.json(
        {
          error: 'DATABASE_URL not configured',
          message: 'DATABASE_URL environment variable is missing. Please set it in Vercel environment variables.'
        },
        { status: 500 }
      )
    }

    // Validate DATABASE_URL format
    if (!dbUrl.startsWith('postgresql://') && !dbUrl.startsWith('postgres://')) {
      return NextResponse.json(
        {
          error: 'Invalid DATABASE_URL',
          message: `DATABASE_URL must start with 'postgresql://' or 'postgres://'. Current value starts with: ${dbUrl.substring(0, 20)}...`,
          hint: 'Please update DATABASE_URL in Vercel environment variables to your Neon PostgreSQL connection string.'
        },
        { status: 500 }
      )
    }

    console.log('🔄 Starting database migration...')
    console.log('📡 Database URL:', dbUrl.replace(/:[^:@]+@/, ':****@')) // Hide password

    // Use Prisma's migrate deploy to create tables
    // Since we can't run prisma migrate deploy directly in API route,
    // we'll use $executeRaw to run the migration SQL
    
    // First, check if tables exist by trying to query them
    let tablesExist = false
    try {
      await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`
      tablesExist = true
      console.log('✅ Tables already exist')
    } catch (error: any) {
      // Tables don't exist, we need to create them
      console.log('📋 Tables do not exist, creating schema...')
      tablesExist = false
    }

    if (tablesExist) {
      // Double-check by verifying multiple tables
      const verifyTables = ['User', 'Supplier', 'Product', 'Order']
      let allExist = true
      for (const table of verifyTables) {
        try {
          await prisma.$queryRawUnsafe(`SELECT 1 FROM "${table}" LIMIT 1`)
        } catch {
          allExist = false
          break
        }
      }
      
      if (allExist) {
        return NextResponse.json({
          success: true,
          message: 'Database tables already exist. You can proceed with seeding.',
          tablesExist: true
        })
      } else {
        console.log('⚠️ Some tables missing, proceeding with migration...')
      }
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
    // IMPORTANT: Execute in order - tables first, then indexes, then constraints
    
    // Split by semicolon, but need to be careful with multi-line statements
    // First, remove comments
    const cleanedSQL = migrationSQL
      .replace(/--.*$/gm, '') // Remove inline comments
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
      .trim()
    
    // Split by semicolon - each statement should end with ;
    const rawStatements = cleanedSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => {
        const trimmed = s.trim()
        return trimmed.length > 0 && 
               !trimmed.startsWith('--') && 
               !trimmed.includes('DO $$')
      })
    
    console.log(`📋 Found ${rawStatements.length} raw SQL statements after splitting`)
    
    // Separate statements by type to ensure correct execution order
    const createTableStatements: string[] = []
    const createIndexStatements: string[] = []
    const alterTableStatements: string[] = []
    const unclassifiedStatements: string[] = []
    
    for (const stmt of rawStatements) {
      const trimmed = stmt.trim()
      if (!trimmed) continue
      
      const upper = trimmed.toUpperCase()
      if (upper.startsWith('CREATE TABLE')) {
        createTableStatements.push(trimmed)
      } else if (upper.startsWith('CREATE UNIQUE INDEX') || upper.startsWith('CREATE INDEX')) {
        createIndexStatements.push(trimmed)
      } else if (upper.startsWith('ALTER TABLE')) {
        alterTableStatements.push(trimmed)
      } else {
        // Log unclassified statements for debugging
        unclassifiedStatements.push(trimmed.substring(0, 50))
      }
    }
    
    console.log(`📊 Categorized: ${createTableStatements.length} tables, ${createIndexStatements.length} indexes, ${alterTableStatements.length} constraints`)
    
    if (unclassifiedStatements.length > 0) {
      console.log(`⚠️ Found ${unclassifiedStatements.length} unclassified statements:`, unclassifiedStatements.slice(0, 3))
    }
    
    if (createTableStatements.length === 0) {
      console.error('❌ CRITICAL: No CREATE TABLE statements found!')
      console.error('   Sample raw statements:', rawStatements.slice(0, 5).map(s => s.substring(0, 80)))
    }
    
    // Execute in correct order: tables first, then indexes, then constraints
    const allStatements = [...createTableStatements, ...createIndexStatements, ...alterTableStatements]
    
    console.log(`📝 Executing ${allStatements.length} SQL statements...`)
    console.log(`   Tables: ${createTableStatements.length}, Indexes: ${createIndexStatements.length}, Constraints: ${alterTableStatements.length}`)
    
    if (createTableStatements.length === 0) {
      console.error('❌ WARNING: No CREATE TABLE statements found!')
      console.error('   First few raw statements:', rawStatements.slice(0, 3).map(s => s.substring(0, 60)))
    } else {
      console.log(`   First CREATE TABLE: ${createTableStatements[0].substring(0, 60)}...`)
    }
    
    const errors: string[] = []
    let executedCount = 0
    
    for (let i = 0; i < allStatements.length; i++) {
      const statement = allStatements[i]
      if (!statement || statement.length < 5) continue
      
      try {
        // Add semicolon if not present
        const sql = statement.endsWith(';') ? statement : statement + ';'
        await prisma.$executeRawUnsafe(sql)
        executedCount++
        if (i < 5 || i % 5 === 0) {
          const preview = statement.substring(0, 50).replace(/\n/g, ' ')
          console.log(`✅ [${i + 1}/${allStatements.length}] ${preview}...`)
        }
      } catch (error: any) {
        const errorMsg = error.message || ''
        // Ignore "already exists" errors
        const isExpectedError = 
          errorMsg.includes('already exists') || 
          errorMsg.includes('duplicate_object') ||
          errorMsg.includes('duplicate key') ||
          (errorMsg.includes('relation') && errorMsg.includes('already exists')) ||
          (errorMsg.includes('constraint') && errorMsg.includes('already exists'))
        
        if (!isExpectedError) {
          const errorDetail = `[${i + 1}/${allStatements.length}] ${statement.substring(0, 50)}... - ${error.message}`
          console.error(`❌ ${errorDetail}`)
          errors.push(errorDetail)
        }
      }
    }
    
    console.log(`📊 Executed ${executedCount}/${allStatements.length} statements`)

    // Verify tables were created by querying information_schema (more reliable)
    console.log('🔍 Verifying tables were created...')
    
    const requiredTables = ['User', 'Supplier', 'Product', 'Order', 'Payment', 'OrderItem', 'Account', 'Session']
    const existingTables: string[] = []
    const missingTables: string[] = []
    
    // Use information_schema to check if tables exist (more reliable than SELECT)
    try {
      const result = await prisma.$queryRawUnsafe<Array<{ table_name: string }>>(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
        AND table_name IN (${requiredTables.map(t => `'${t}'`).join(', ')})
      `)
      
      const foundTables = result.map(r => r.table_name)
      
      for (const table of requiredTables) {
        if (foundTables.includes(table)) {
          existingTables.push(table)
        } else {
          missingTables.push(table)
        }
      }
      
      console.log(`✅ Found ${existingTables.length}/${requiredTables.length} tables`)
      if (missingTables.length > 0) {
        console.log(`❌ Missing tables: ${missingTables.join(', ')}`)
      }
    } catch (error: any) {
      console.error('❌ Error checking information_schema:', error.message)
      // Fallback to direct SELECT queries
      for (const tableName of requiredTables) {
        try {
          await prisma.$queryRawUnsafe(`SELECT 1 FROM "${tableName}" LIMIT 1`)
          existingTables.push(tableName)
        } catch {
          missingTables.push(tableName)
        }
      }
    }

    // If critical tables are missing, migration failed
    const criticalTables = ['User', 'Supplier', 'Product', 'Order']
    const missingCritical = criticalTables.filter(t => missingTables.includes(t))
    
    if (missingCritical.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Migration failed - critical tables not created',
        message: `The following critical tables are missing: ${missingCritical.join(', ')}`,
        details: 'The migration SQL may not have executed properly. Check Vercel function logs.',
        executedStatements: executedCount,
        totalStatements: allStatements.length,
        existingTables,
        missingTables,
        errors: errors.length > 0 ? errors.slice(0, 10) : ['No errors logged, but tables not found'],
        hint: 'Try running the migration again. If it persists, check that DATABASE_URL is correct and the database is accessible.'
      }, { status: 500 })
    }

    if (missingTables.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Some tables are missing',
        missingTables,
        existingTables,
        message: 'Migration partially completed. Some tables are missing.',
        warnings: errors.length > 0 ? errors.slice(0, 10) : undefined
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Database migration completed successfully! All tables created and verified.',
      nextStep: 'Now you can run the seed endpoint to populate data.',
      verifiedTables: existingTables,
      executedStatements: executedCount,
      totalStatements: allStatements.length,
      warnings: errors.length > 0 ? errors.slice(0, 5) : undefined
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
