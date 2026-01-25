import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import crypto from 'crypto'

// GET endpoint to test if webhook URL is accessible
export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'Webhook endpoint is accessible',
    timestamp: new Date().toISOString(),
    endpoint: '/api/payments/mpesa-callback',
    note: 'This endpoint accepts POST requests from M-Pesa Daraja webhooks'
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('Payment webhook received:', JSON.stringify(body, null, 2))
    
    // Handle Flutterwave webhook format 1: Direct transaction object (MPESA_TRANSACTION)
    // Format: { id, txRef, flwRef, status, amount, customer, ... }
    if (body.txRef && (body.status === 'successful' || body.status === 'failed')) {
      const txRef = body.txRef
      const flwRef = body.flwRef || body.orderRef
      const status = body.status
      const amount = body.amount
      
      console.log('Flutterwave direct transaction webhook:', {
        id: body.id,
        txRef,
        flwRef,
        status,
        amount
      })
      
      // Find payment by transaction reference
      const payment = await prisma.payment.findFirst({
        where: {
          transactionId: txRef,
          method: 'MPESA'
        },
        include: {
          order: true
        }
      })

      if (!payment) {
        console.error('Payment not found for txRef:', txRef)
        console.error('Searched for transactionId:', txRef)
        // Try to find by order ID if txRef contains order ID
        const orderIdMatch = txRef.match(/ORDER-([^-]+)/)
        if (orderIdMatch) {
          const orderId = orderIdMatch[1]
          console.error('Trying to find payment by orderId:', orderId)
          const paymentByOrder = await prisma.payment.findFirst({
            where: {
              orderId: orderId,
              method: 'MPESA'
            }
          })
          if (paymentByOrder) {
            console.log('Found payment by orderId:', paymentByOrder.id)
            // Update this payment instead
            if (status === 'successful') {
              // Calculate admin commission (20% of payment amount)
              const adminCommission = paymentByOrder.amount * 0.20
              await prisma.payment.update({
                where: { id: paymentByOrder.id },
                data: {
                  status: 'COMPLETED',
                  transactionId: flwRef || txRef,
                  adminCommission
                }
              })
              await prisma.order.update({
                where: { id: paymentByOrder.orderId },
                data: {
                  status: 'CONFIRMED'
                }
              })
              return NextResponse.json({ 
                success: true,
                message: 'Payment processed successfully'
              })
            }
          }
        }
        return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
      }

      if (status === 'successful') {
        console.log('Flutterwave M-Pesa payment successful:', {
          txRef,
          flwRef,
          amount
        })

        // Calculate admin commission (20% of payment amount)
        const adminCommission = payment.amount * 0.20
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            transactionId: flwRef || txRef,
            adminCommission
          }
        })

        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            status: 'CONFIRMED'
          }
        })

        return NextResponse.json({ 
          success: true,
          message: 'Payment processed successfully'
        })
      } else if (status === 'failed') {
        console.log('Flutterwave M-Pesa payment failed:', {
          txRef,
          status
        })

        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED'
          }
        })

        return NextResponse.json({ 
          success: false,
          message: 'Payment failed'
        })
      }
    }
    
    // Handle Flutterwave webhook format 2: Event-based (has event and data)
    // Format: { event: "charge.completed", data: { ... } }
    if (body.event && body.data) {
      const { event, data } = body
      
      // Verify webhook signature (optional but recommended)
      const secretHash = process.env.FLUTTERWAVE_SECRET_HASH
      if (secretHash) {
        const signature = request.headers.get('verif-hash')
        if (signature !== secretHash) {
          console.error('Invalid webhook signature')
          return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
        }
      }
      
      // Find payment by Flutterwave transaction reference
      const txRef = data.tx_ref || data.flw_ref
      if (!txRef) {
        console.error('No transaction reference in webhook')
        return NextResponse.json({ error: 'Invalid webhook data' }, { status: 400 })
      }
      
      const payment = await prisma.payment.findFirst({
        where: {
          transactionId: txRef,
          method: 'MPESA'
        },
        include: {
          order: true
        }
      })

      if (!payment) {
        console.error('Payment not found for tx_ref:', txRef)
        return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
      }

      // Handle different Flutterwave events
      if (event === 'charge.completed' && data.status === 'successful') {
        // Payment successful
        console.log('Flutterwave M-Pesa payment successful:', {
          txRef: txRef,
          flwRef: data.flw_ref,
          amount: data.amount
        })

        // Calculate admin commission (20% of payment amount)
        const adminCommission = payment.amount * 0.20
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            transactionId: data.flw_ref || data.id?.toString() || txRef,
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

        return NextResponse.json({ 
          success: true,
          message: 'Payment processed successfully'
        })
      } else if (event === 'charge.completed' && data.status === 'failed') {
        // Payment failed
        console.log('Flutterwave M-Pesa payment failed:', {
          txRef: txRef,
          status: data.status,
          processorResponse: data.processor_response
        })

        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED'
          }
        })

        return NextResponse.json({ 
          success: false,
          message: data.processor_response || 'Payment failed'
        })
      } else {
        // Other events (pending, etc.)
        console.log('Flutterwave webhook event:', event, 'Status:', data.status)
        return NextResponse.json({ 
          success: true,
          message: 'Webhook received'
        })
      }
    }
    
    // Handle M-Pesa Daraja callback format
    // Format: { Body: { stkCallback: { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } } }
    if (body.Body?.stkCallback) {
      const stkCallback = body.Body.stkCallback
      const checkoutRequestID = stkCallback.CheckoutRequestID
      const resultCode = stkCallback.ResultCode
      const resultDesc = stkCallback.ResultDesc
      const callbackMetadata = stkCallback.CallbackMetadata

      console.log('M-Pesa Daraja callback received:', {
        checkoutRequestID,
        resultCode,
        resultDesc
      })

      if (!checkoutRequestID) {
        return NextResponse.json({ error: 'Invalid callback format' }, { status: 400 })
      }

      // Find payment by CheckoutRequestID
      const payment = await prisma.payment.findFirst({
        where: {
          transactionId: checkoutRequestID,
          method: 'MPESA'
        },
        include: {
          order: true
        }
      })

      if (!payment) {
        console.error('Payment not found for CheckoutRequestID:', checkoutRequestID)
        // Try to find by order ID if checkoutRequestID contains order ID
        const orderIdMatch = checkoutRequestID.match(/ORDER-([^-]+)/)
        if (orderIdMatch) {
          const orderId = orderIdMatch[1]
          const paymentByOrder = await prisma.payment.findFirst({
            where: {
              orderId: orderId,
              method: 'MPESA',
              status: 'PENDING'
            },
            include: {
              order: true
            }
          })
          if (paymentByOrder) {
            // Update payment with CheckoutRequestID and process
            if (resultCode === 0) {
              const receiptNumber = callbackMetadata?.Item?.find(
                (item: any) => item.Name === 'MpesaReceiptNumber'
              )?.Value

              const adminCommission = paymentByOrder.amount * 0.20
              await prisma.payment.update({
                where: { id: paymentByOrder.id },
                data: {
                  status: 'COMPLETED',
                  transactionId: receiptNumber || checkoutRequestID,
                  adminCommission
                }
              })

              await prisma.order.update({
                where: { id: paymentByOrder.orderId },
                data: {
                  status: 'CONFIRMED'
                }
              })

              return NextResponse.json({ 
                success: true,
                message: 'Payment processed successfully'
              })
            } else {
              await prisma.payment.update({
                where: { id: paymentByOrder.id },
                data: {
                  status: 'FAILED'
                }
              })
              return NextResponse.json({ 
                success: false,
                message: resultDesc || 'Payment failed'
              })
            }
          }
        }
        return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
      }

      // Process payment based on result code
      if (resultCode === 0) {
        // Payment successful
        const receiptNumber = callbackMetadata?.Item?.find(
          (item: any) => item.Name === 'MpesaReceiptNumber'
        )?.Value

        const amount = callbackMetadata?.Item?.find(
          (item: any) => item.Name === 'Amount'
        )?.Value

        console.log('M-Pesa Daraja payment successful:', {
          checkoutRequestID,
          receiptNumber,
          amount
        })

        // Calculate admin commission (20% of payment amount)
        const adminCommission = payment.amount * 0.20
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            transactionId: receiptNumber || checkoutRequestID,
            adminCommission
          }
        })

        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            status: 'CONFIRMED'
          }
        })

        return NextResponse.json({ 
          success: true,
          message: 'Payment processed successfully'
        })
      } else {
        // Payment failed
        console.log('M-Pesa Daraja payment failed:', {
          checkoutRequestID,
          resultCode,
          resultDesc
        })

        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED'
          }
        })

        return NextResponse.json({ 
          success: false,
          message: resultDesc || 'Payment failed'
        })
      }
    }

    return NextResponse.json({ error: 'Invalid webhook format' }, { status: 400 })
  } catch (error: any) {
    console.error('Payment webhook error:', error)
    return NextResponse.json(
      { error: 'Callback processing failed', message: error.message },
      { status: 500 }
    )
  }
}
