import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

// Supplier creates a withdrawal request or lists their requests

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'SUPPLIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
      include: {
        withdrawalRequests: {
          orderBy: { createdAt: 'desc' }
        }
      }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    return NextResponse.json({
      walletBalance: supplier.walletBalance,
      withdrawalRequests: supplier.withdrawalRequests
    })
  } catch (error) {
    console.error('Error fetching withdrawal requests:', error)
    return NextResponse.json(
      { error: 'Failed to fetch withdrawal requests' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'SUPPLIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { amount, notes } = await request.json()

    const numericAmount = Number(amount)
    if (!numericAmount || numericAmount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    if (numericAmount > supplier.walletBalance) {
      return NextResponse.json(
        { error: 'Requested amount exceeds available wallet balance' },
        { status: 400 }
      )
    }

    const requestRecord = await prisma.withdrawalRequest.create({
      data: {
        supplierId: supplier.id,
        amount: numericAmount,
        status: 'PENDING',
        notes: notes || null
      }
    })

    return NextResponse.json(
      {
        success: true,
        request: requestRecord
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating withdrawal request:', error)
    return NextResponse.json(
      { error: 'Failed to create withdrawal request' },
      { status: 500 }
    )
  }
}

