import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

// Admin: approve or reject a withdrawal request

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { action, notes } = await request.json()

    if (!['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    // Handle both Promise and direct params (for Next.js version compatibility)
    const resolvedParams = params instanceof Promise ? await params : params

    const result = await prisma.$transaction(async (tx) => {
      const requestRecord = await tx.withdrawalRequest.findUnique({
        where: { id: resolvedParams.id },
        include: {
          supplier: true
        }
      })

      if (!requestRecord) {
        throw new Error('Request not found')
      }

      if (requestRecord.status !== 'PENDING') {
        throw new Error('Request has already been processed')
      }

      if (action === 'REJECT') {
        return tx.withdrawalRequest.update({
          where: { id: resolvedParams.id },
          data: {
            status: 'REJECTED',
            notes: notes || requestRecord.notes,
            processedAt: new Date(),
            processedBy: session.user.id
          }
        })
      }

      // APPROVE
      if (requestRecord.amount > requestRecord.supplier.walletBalance) {
        throw new Error('Insufficient wallet balance to approve withdrawal')
      }

      const updatedSupplier = await tx.supplier.update({
        where: { id: requestRecord.supplierId },
        data: {
          walletBalance: {
            decrement: requestRecord.amount
          },
          walletTransactions: {
            create: {
              amount: -requestRecord.amount,
              type: 'WITHDRAWAL',
              description:
                notes ||
                `Withdrawal approved by ${session.user.name || session.user.email}`,
              createdBy: session.user.id
            }
          }
        }
      })

      await tx.withdrawalRequest.update({
        where: { id: resolvedParams.id },
        data: {
          status: 'APPROVED',
          notes: notes || requestRecord.notes,
          processedAt: new Date(),
          processedBy: session.user.id
        }
      })

      return updatedSupplier
    })

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error('Error processing withdrawal request:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to process withdrawal'
      },
      { status: 400 }
    )
  }
}

