import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { role } = await request.json()

    if (!role || (role !== 'CUSTOMER' && role !== 'SUPPLIER')) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }

    // Update user role
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: { role }
    })

    return NextResponse.json({ 
      success: true,
      role: updatedUser.role 
    })
  } catch (error) {
    console.error('Error setting user role:', error)
    return NextResponse.json(
      { error: 'Failed to set user role' },
      { status: 500 }
    )
  }
}
