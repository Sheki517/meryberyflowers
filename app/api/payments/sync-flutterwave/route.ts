import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import axios from 'axios'

/**
 * Sync payment status with Flutterwave
 * POST /api/payments/sync-flutterwave
 * Body: { transactionId: "9961235" } or { txRef: "ORDER-..." }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transactionId, txRef } = body
    
    if (!transactionId && !txRef) {
      return NextResponse.json(
        { error: 'Either transactionId or txRef is required' },
        { status: 400 }
      )
    }

    const flwSecretKey = process.env.FLUTTERWAVE_SECRET_KEY
    
    if (!flwSecretKey) {
      return NextResponse.json(
        { error: 'Flutterwave secret key not configured' },
        { status: 500 }
      )
    }

    // If txRef provided, we need to find the transaction first
    let flutterwaveTransactionId = transactionId
    
    if (txRef && !transactionId) {
      // Search for transaction by tx_ref
      // Note: Flutterwave doesn't have a direct search by tx_ref endpoint
      // So we'll find the payment in our DB and use its stored transactionId
      const payment = await prisma.payment.findFirst({
        where: {
          transactionId: txRef,
          method: 'MPESA'
        }
      })
      
      if (payment && payment.transactionId) {
        // Try to extract Flutterwave ID from transactionId or use verification
        // For now, we'll need the user to provide the Flutterwave transaction ID
        return NextResponse.json(
          { 
            error: 'Please provide Flutterwave transaction ID. Use the verify endpoint first to get it.',
            hint: `Visit: /api/payments/verify-flutterwave?id=<flutterwave_id>`
          },
          { status: 400 }
        )
      }
    }

    if (!flutterwaveTransactionId) {
      return NextResponse.json(
        { error: 'Flutterwave transaction ID is required' },
        { status: 400 }
      )
    }

    console.log('Syncing Flutterwave transaction:', flutterwaveTransactionId)

    // Verify transaction with Flutterwave
    const response = await axios.get(
      `https://api.flutterwave.com/v3/transactions/${flutterwaveTransactionId}/verify`,
      {
        headers: {
          'Authorization': `Bearer ${flwSecretKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    )

    const transaction = response.data.data

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found in Flutterwave' },
        { status: 404 }
      )
    }

    // Find payment in our database
    const payment = await prisma.payment.findFirst({
      where: {
        OR: [
          { transactionId: transaction.tx_ref },
          { transactionId: transaction.flw_ref },
          { transactionId: transaction.id?.toString() }
        ],
        method: 'MPESA'
      },
      include: {
        order: true
      }
    })

    if (!payment) {
      return NextResponse.json(
        { 
          error: 'Payment not found in database',
          transaction: {
            tx_ref: transaction.tx_ref,
            flw_ref: transaction.flw_ref,
            id: transaction.id
          }
        },
        { status: 404 }
      )
    }

    // Update payment status based on Flutterwave status
    let newStatus: 'PENDING' | 'COMPLETED' | 'FAILED' = 'PENDING'
    if (transaction.status === 'successful') {
      newStatus = 'COMPLETED'
    } else if (transaction.status === 'failed') {
      newStatus = 'FAILED'
    }

    // Only update if status changed
    if (payment.status !== newStatus) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: newStatus,
          transactionId: transaction.flw_ref || transaction.tx_ref || payment.transactionId
        }
      })

      // Update order status if payment completed
      if (newStatus === 'COMPLETED') {
        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            status: 'CONFIRMED'
          }
        })
      }

      return NextResponse.json({
        success: true,
        message: `Payment status updated from ${payment.status} to ${newStatus}`,
        payment: {
          id: payment.id,
          status: newStatus,
          transactionId: transaction.flw_ref || transaction.tx_ref
        },
        order: {
          id: payment.orderId,
          status: newStatus === 'COMPLETED' ? 'CONFIRMED' : payment.order.status
        }
      })
    } else {
      return NextResponse.json({
        success: true,
        message: 'Payment status is already up to date',
        payment: {
          id: payment.id,
          status: payment.status
        }
      })
    }
  } catch (error: any) {
    console.error('Error syncing Flutterwave transaction:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    })

    return NextResponse.json(
      { 
        error: 'Failed to sync transaction',
        message: error.response?.data?.message || error.message
      },
      { status: 500 }
    )
  }
}
