import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET() {
  try {
    // Test database connection
    const productCount = await prisma.product.count()
    
    return NextResponse.json({
      success: true,
      productCount,
      databaseUrl: process.env.DATABASE_URL || 'not set',
      nodeEnv: process.env.NODE_ENV
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      databaseUrl: process.env.DATABASE_URL || 'not set',
      nodeEnv: process.env.NODE_ENV
    }, { status: 500 })
  }
}
