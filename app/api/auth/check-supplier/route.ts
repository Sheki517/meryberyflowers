import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ hasProfile: false, isSupplier: false })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        supplier: true
      }
    })

    if (!user) {
      return NextResponse.json({ hasProfile: false, isSupplier: false })
    }

    return NextResponse.json({
      isSupplier: user.role === 'SUPPLIER',
      hasProfile: !!user.supplier
    })
  } catch (error) {
    console.error('Error checking supplier profile:', error)
    return NextResponse.json({ hasProfile: false, isSupplier: false })
  }
}
