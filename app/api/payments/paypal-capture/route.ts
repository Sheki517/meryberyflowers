import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'
import { Client, Environment, OrdersController } from '@paypal/paypal-server-sdk'

const getPayPalClient = () => {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error('PayPal credentials not configured')
  }
  
  return new Client({
    clientCredentialsAuthCredentials: {
      oAuthClientId: process.env.PAYPAL_CLIENT_ID,
      oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET
    },
    timeout: 0,
    environment: process.env.PAYPAL_ENV === 'production' ? Environment.Production : Environment.Sandbox
  })
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { orderId: paypalOrderId } = await request.json()

    if (!paypalOrderId) {
      return NextResponse.json({ error: 'PayPal order ID required' }, { status: 400 })
    }

    const client = getPayPalClient()
    const ordersController = new OrdersController(client)

    // Capture the PayPal order
    const response = await ordersController.captureOrder({
      id: paypalOrderId,
      body: {}
    })

    if (response.result?.status === 'COMPLETED') {
      // Find payment by PayPal order ID
      const payment = await prisma.payment.findFirst({
        where: {
          transactionId: paypalOrderId,
          method: 'PAYPAL'
        },
        include: {
          order: true
        }
      })

      if (payment) {
        // Calculate admin commission (20% of payment amount)
        const adminCommission = payment.amount * 0.20
        
        // Update payment status
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            transactionId: response.result.id || paypalOrderId,
            adminCommission
          }
        })

        // Update order status
        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            status: 'CONFIRMED'
          }
        })
      }

      return NextResponse.json({
        success: true,
        order: response.result
      })
    } else {
      return NextResponse.json(
        { error: 'Payment not completed', status: response.result?.status },
        { status: 400 }
      )
    }
  } catch (error: any) {
    console.error('PayPal capture error:', error)
    return NextResponse.json(
      { 
        error: 'Payment capture failed',
        message: error.message || 'Unknown error'
      },
      { status: 500 }
    )
  }
}
