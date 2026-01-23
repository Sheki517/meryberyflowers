#!/usr/bin/env node

/**
 * Run database migrations directly using Neon connection string
 * Usage: node run-migrations.js
 */

const { PrismaClient } = require('@prisma/client')
const fs = require('fs')
const path = require('path')

// Get connection string from environment or use the one provided
const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_wOimB2Lv5Jyn@ep-plain-resonance-ahqqem2o-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require'

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: DATABASE_URL
    }
  }
})

async function runMigrations() {
  try {
    console.log('🔄 Starting database migrations...')
    console.log('📡 Connecting to:', DATABASE_URL.replace(/:[^:@]+@/, ':****@')) // Hide password

    // Read the migration SQL file
    const sqlFile = path.join(__dirname, 'NEON_MIGRATION.sql')
    const sql = fs.readFileSync(sqlFile, 'utf-8')

    // Split into individual statements - handle multi-line statements better
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => {
        // Filter out comments and empty lines
        const trimmed = s.trim()
        return trimmed.length > 0 && 
               !trimmed.startsWith('--') && 
               !trimmed.startsWith('/*') &&
               trimmed !== ''
      })
      .map(s => s.replace(/--.*$/gm, '').trim()) // Remove inline comments
      .filter(s => s.length > 0)

    console.log(`📝 Found ${statements.length} SQL statements to execute`)
    console.log(`   First statement preview: ${statements[0]?.substring(0, 60)}...`)

    let successCount = 0
    let errorCount = 0
    let skippedCount = 0
    const errors = []

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      if (!statement || statement.length < 10) {
        skippedCount++
        continue
      }

      try {
        // Execute the statement
        await prisma.$executeRawUnsafe(statement + ';')
        successCount++
        const preview = statement.substring(0, 40).replace(/\n/g, ' ')
        console.log(`✅ [${i + 1}/${statements.length}] ${preview}...`)
      } catch (error) {
        // Check if it's an "already exists" type error
        const errorMsg = error.message || ''
        const isExpectedError = 
          errorMsg.includes('already exists') ||
          errorMsg.includes('duplicate_object') ||
          errorMsg.includes('duplicate key') ||
          errorMsg.includes('relation') && errorMsg.includes('already exists') ||
          errorMsg.includes('constraint') && errorMsg.includes('already exists')

        if (isExpectedError) {
          skippedCount++
          const preview = statement.substring(0, 40).replace(/\n/g, ' ')
          console.log(`⏭️  [${i + 1}/${statements.length}] Skipped (already exists): ${preview}...`)
        } else {
          errorCount++
          errors.push({
            statement: statement.substring(0, 100),
            error: error.message
          })
          const preview = statement.substring(0, 40).replace(/\n/g, ' ')
          console.error(`❌ [${i + 1}/${statements.length}] Error: ${preview}...`)
          console.error(`   Error: ${error.message.substring(0, 150)}`)
        }
      }
    }

    console.log('\n📊 Migration Summary:')
    console.log(`   ✅ Successful: ${successCount}`)
    console.log(`   ⏭️  Skipped (already exists): ${skippedCount}`)
    console.log(`   ❌ Errors: ${errorCount}`)
    
    if (errors.length > 0) {
      console.log('\n❌ Error Details:')
      errors.forEach((err, idx) => {
        console.log(`   ${idx + 1}. ${err.statement}`)
        console.log(`      ${err.error.substring(0, 100)}`)
      })
    }

    // Verify tables were created
    console.log('\n🔍 Verifying tables...')
    const tables = ['User', 'Supplier', 'Product', 'Order', 'Payment']
    const missingTables = []

    for (const tableName of tables) {
      try {
        await prisma.$queryRawUnsafe(`SELECT 1 FROM "${tableName}" LIMIT 1`)
        console.log(`   ✅ Table "${tableName}" exists`)
      } catch (error) {
        missingTables.push(tableName)
        console.log(`   ❌ Table "${tableName}" missing`)
      }
    }

    if (missingTables.length > 0) {
      console.error('\n❌ Some tables are missing:', missingTables.join(', '))
      console.error('   Check the errors above for details')
      process.exit(1)
    }

    console.log('\n✅ All migrations completed successfully!')
    console.log('🎯 Next step: Run the seed endpoint:')
    console.log('   curl -X POST "https://meryberyflowers.vercel.app/api/admin/seed?secret=seed-secret-12345"')

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message)
    console.error(error.stack)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

runMigrations()
