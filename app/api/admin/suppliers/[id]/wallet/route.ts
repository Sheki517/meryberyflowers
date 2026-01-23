import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

// Add money to supplier wallet
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { amount, description } = await request.json()

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 })
    }

    // Handle both Promise and direct params (for Next.js version compatibility)
    const resolvedParams = params instanceof Promise ? await params : params

    // Get supplier
    const supplier = await prisma.supplier.findUnique({
      where: { id: resolvedParams.id }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    // Update wallet balance and create transaction
    const updatedSupplier = await prisma.supplier.update({
      where: { id: resolvedParams.id },
      data: {
        walletBalance: {
          increment: amount
        },
        walletTransactions: {
          create: {
            amount,
            type: 'DEPOSIT',
            description: description || `Admin deposit by ${session.user.name || session.user.email}`,
            createdBy: session.user.id
          }
        }
      },
      include: {
        walletTransactions: {
          orderBy: { createdAt: 'desc' },
          take: 5
        }
      }
    })

    return NextResponse.json({
      success: true,
      supplier: {
        id: updatedSupplier.id,
        walletBalance: updatedSupplier.walletBalance
      },
      transaction: updatedSupplier.walletTransactions[0]
    })
  } catch (error) {
    console.error('Error adding to wallet:', error)
    return NextResponse.json(
      { error: 'Failed to add to wallet' },
      { status: 500 }
    )
  }
}

// Get supplier wallet transactions
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Handle both Promise and direct params (for Next.js version compatibility)
    const resolvedParams = params instanceof Promise ? await params : params

    const supplier = await prisma.supplier.findUnique({
      where: { id: resolvedParams.id },
      include: {
        walletTransactions: {
          orderBy: { createdAt: 'desc' },
          take: 50
        }
      }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    return NextResponse.json({
      walletBalance: supplier.walletBalance,
      transactions: supplier.walletTransactions
    })
  } catch (error) {
    console.error('Error fetching wallet:', error)
    return NextResponse.json(
      { error: 'Failed to fetch wallet' },
      { status: 500 }
    )
  }
}
