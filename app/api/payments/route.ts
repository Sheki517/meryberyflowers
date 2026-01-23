import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'
import { Client, Environment, OrdersController, CheckoutPaymentIntent } from '@paypal/paypal-server-sdk'
import Flutterwave from 'flutterwave-node-v3'
import axios from 'axios'
import crypto from 'crypto'

// Initialize PayPal client
const getPayPalClient = () => {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error('PayPal credentials not configured')
  }
  
  const environment = process.env.PAYPAL_ENV === 'production' ? Environment.Production : Environment.Sandbox
  
  console.log('Initializing PayPal client:', {
    hasClientId: !!process.env.PAYPAL_CLIENT_ID,
    hasClientSecret: !!process.env.PAYPAL_CLIENT_SECRET,
    environment: process.env.PAYPAL_ENV || 'sandbox',
    envType: environment === Environment.Production ? 'Production' : 'Sandbox'
  })
  
  return new Client({
    clientCredentialsAuthCredentials: {
      oAuthClientId: process.env.PAYPAL_CLIENT_ID,
      oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET
    },
    timeout: 30000, // 30 second timeout
    environment: environment
  })
}

// Initialize Flutterwave client
const getFlutterwaveClient = () => {
  const publicKey = process.env.FLUTTERWAVE_PUBLIC_KEY
  const secretKey = process.env.FLUTTERWAVE_SECRET_KEY
  
  if (!publicKey || !secretKey) {
    throw new Error('Flutterwave credentials not configured. Please add FLUTTERWAVE_PUBLIC_KEY and FLUTTERWAVE_SECRET_KEY to your .env.local file.')
  }
  
  console.log('Initializing Flutterwave client:', {
    hasPublicKey: !!publicKey,
    hasSecretKey: !!secretKey,
    publicKeyPrefix: publicKey.substring(0, 10) + '...',
    environment: process.env.FLUTTERWAVE_ENV || 'sandbox'
  })
  
  return new Flutterwave(publicKey, secretKey)
}

// M-Pesa STK Push function (via Flutterwave)
async function initiateMpesaSTKPush(phoneNumber: string, amount: number, orderId: string) {
  const flw = getFlutterwaveClient()
  
  // Format phone number (ensure it starts with country code)
  let formattedPhone = phoneNumber.trim().replace(/\s+/g, '')
  
  // Remove + if present
  if (formattedPhone.startsWith('+')) {
    formattedPhone = formattedPhone.substring(1)
  }
  
  // Ensure it starts with 254 (Kenya country code)
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '254' + formattedPhone.substring(1)
  } else if (!formattedPhone.startsWith('254')) {
    formattedPhone = '254' + formattedPhone
  }

  // Validate phone number format (should be 12 digits: 254XXXXXXXXX)
  if (!/^254\d{9}$/.test(formattedPhone)) {
    throw new Error(`Invalid phone number format. Expected format: 254XXXXXXXXX or 0XXXXXXXXX. Got: ${phoneNumber}`)
  }

  console.log('Initiating Flutterwave M-Pesa payment:', {
    originalPhone: phoneNumber,
    formattedPhone,
    amount,
    orderId
  })

  try {
    // Flutterwave Charge API for M-Pesa STK Push
    // Use Charge API with type=mpesa for collecting payments (STK Push)
    // MobileMoney is for transfers, Charge is for collecting payments
    const txRef = `ORDER-${orderId}-${Date.now()}`
    const payload = {
      tx_ref: txRef, // Unique transaction reference
      amount: Math.round(amount),
      currency: 'KES',
      network: 'SAFARICOM', // Required: SAFARICOM or AIRTEL for KES
      email: 'customer@example.com', // Can be retrieved from order/user if available
      phone_number: formattedPhone,
      fullname: 'Customer' // Optional, can be retrieved from order if available
    }

    console.log('=== FLUTTERWAVE M-PESA REQUEST ===')
    console.log('Endpoint: https://api.flutterwave.com/v3/charges?type=mpesa')
    console.log('Payload:', JSON.stringify(payload, null, 2))
    console.log('Has Secret Key:', !!process.env.FLUTTERWAVE_SECRET_KEY)
    console.log('Secret Key Prefix:', process.env.FLUTTERWAVE_SECRET_KEY?.substring(0, 15) + '...')

    // Use Charge API endpoint directly via axios since SDK method might not exist
    // Flutterwave Charge API: POST /v3/charges?type=mpesa
    const flwSecretKey = process.env.FLUTTERWAVE_SECRET_KEY
    
    if (!flwSecretKey) {
      throw new Error('FLUTTERWAVE_SECRET_KEY is not configured')
    }
    
    let chargeResponse
    try {
      chargeResponse = await axios.post(
        'https://api.flutterwave.com/v3/charges?type=mpesa',
        payload,
        {
          headers: {
            'Authorization': `Bearer ${flwSecretKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000,
          validateStatus: () => true // Don't throw on any status code
        }
      )
    } catch (axiosError: any) {
      console.error('=== AXIOS REQUEST ERROR ===')
      console.error('Error:', axiosError.message)
      console.error('Code:', axiosError.code)
      console.error('Response:', axiosError.response?.data)
      console.error('Status:', axiosError.response?.status)
      throw axiosError
    }
    
    console.log('=== FLUTTERWAVE M-PESA RESPONSE ===')
    console.log('HTTP Status:', chargeResponse.status)
    console.log('Response Data:', JSON.stringify(chargeResponse.data, null, 2))
    
    const response = chargeResponse.data
    
    // Check for HTTP errors first
    if (chargeResponse.status !== 200) {
      const errorMsg = response.message || response.error || `HTTP ${chargeResponse.status}: ${chargeResponse.statusText}`
      console.error('=== FLUTTERWAVE HTTP ERROR ===')
      console.error('Status:', chargeResponse.status)
      console.error('Message:', errorMsg)
      console.error('Full Response:', JSON.stringify(response, null, 2))
      throw new Error(`Flutterwave API error (${chargeResponse.status}): ${errorMsg}`)
    }
    
    console.log('Flutterwave M-Pesa response status:', response.status)
    console.log('Flutterwave M-Pesa response message:', response.message)
    console.log('Flutterwave M-Pesa response data:', response.data)

    // Flutterwave returns status 'success' or 'pending' when STK push is sent
    if (response.status === 'success' || response.status === 'pending' || response.status === 'pending-validation') {
      const txRef = response.data?.tx_ref || response.data?.flw_ref || `ORDER-${orderId}`
      console.log('=== M-PESA STK PUSH SUCCESS ===')
      console.log('Transaction Reference:', txRef)
      console.log('Flutterwave ID:', response.data?.id)
      
      return {
        checkoutRequestID: txRef,
        responseCode: '0',
        responseDescription: response.message || response.data?.processor_response || 'STK Push sent successfully',
        customerMessage: response.message || response.data?.customer?.message || 'Please check your phone to complete the payment',
        flutterwaveTxRef: txRef,
        flutterwaveId: response.data?.id
      }
    } else {
      const errorMsg = response.message || response.data?.processor_response || 'Failed to initiate M-Pesa payment'
      console.error('=== FLUTTERWAVE NON-SUCCESS STATUS ===')
      console.error('Status:', response.status)
      console.error('Message:', errorMsg)
      console.error('Full Response:', JSON.stringify(response, null, 2))
      throw new Error(errorMsg)
    }
  } catch (error: any) {
    console.error('=== FLUTTERWAVE M-PESA ERROR (CATCH BLOCK) ===')
    console.error('Error Message:', error.message)
    console.error('Error Stack:', error.stack)
    
    if (error.response) {
      console.error('Response Status:', error.response.status)
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2))
      console.error('Response Headers:', error.response.headers)
    } else if (error.request) {
      console.error('Request made but no response received')
      console.error('Request:', error.request)
    }
    
    console.error('Error Code:', error.code)
    console.error('Full Error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2))
    
    // Handle Flutterwave-specific errors
    if (error.response?.data) {
      const errorMsg = error.response.data.message || error.response.data.error || error.message || 'M-Pesa payment initiation failed'
      throw new Error(`Flutterwave M-Pesa error: ${errorMsg}`)
    }
    
    throw error
  }
}

// PayPal payment function
async function createPayPalOrder(amount: number, currency: string, orderId: string) {
  try {
    const client = getPayPalClient()
    const ordersController = new OrdersController(client)

    console.log('PayPal client initialized, creating order...')
    
    const response = await ordersController.createOrder({
      body: {
        intent: CheckoutPaymentIntent.Capture,
        purchaseUnits: [{
          referenceId: orderId,
          amount: {
            currencyCode: currency,
            value: amount.toFixed(2)
          },
          description: `Payment for order ${orderId}`
        }],
        applicationContext: {
          returnUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/checkout/success?orderId=${orderId}`,
          cancelUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/checkout?error=cancelled`
        }
      }
    })

    console.log('PayPal order creation response:', {
      hasResult: !!response.result,
      orderId: response.result?.id,
      status: response.result?.status,
      linksCount: response.result?.links?.length
    })

    if (!response.result) {
      throw new Error('PayPal API returned no result')
    }

    return response.result
  } catch (error: any) {
    console.error('Error in createPayPalOrder:', {
      message: error.message,
      code: error.code,
      status: error.statusCode || error.response?.status,
      body: error.body || error.response?.data
    })
    throw error
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('Payment request received')
    const session = await getServerSession(authOptions)
    
    let requestBody
    try {
      requestBody = await request.json()
    } catch (parseError: any) {
      console.error('Failed to parse request body:', parseError)
      return NextResponse.json(
        { error: 'Invalid request body', message: parseError.message },
        { status: 400 }
      )
    }
    
    const { orderId, method, amount, currency, phoneNumber } = requestBody
    
    console.log('Payment request data:', {
      orderId,
      method,
      amount,
      currency,
      hasPhoneNumber: !!phoneNumber
    })
    
    if (!orderId || !method || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields', message: 'orderId, method, and amount are required' },
        { status: 400 }
      )
    }

    // Validate order - allow guest orders
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true }
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Check if order already paid
    type OrderPayment = (typeof order.payments)[number]
    const existingPayment = order.payments.find(
      (payment: OrderPayment) => payment.status === 'COMPLETED'
    )
    if (existingPayment) {
      return NextResponse.json({ error: 'Order already paid' }, { status: 400 })
    }

    let transactionId: string | undefined
    let paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' = 'PENDING'
    let paymentData: any = {}

    if (method === 'MPESA') {
      if (!phoneNumber) {
        return NextResponse.json({ error: 'Phone number required for M-Pesa' }, { status: 400 })
      }

      try {
        const mpesaResponse = await initiateMpesaSTKPush(phoneNumber, amount, orderId)
        
        if (mpesaResponse.responseCode === '0') {
          transactionId = mpesaResponse.flutterwaveTxRef || mpesaResponse.checkoutRequestID
          paymentStatus = 'PENDING' // M-Pesa payments are pending until webhook
          paymentData = {
            checkoutRequestID: mpesaResponse.checkoutRequestID,
            customerMessage: mpesaResponse.customerMessage,
            flutterwaveTxRef: mpesaResponse.flutterwaveTxRef,
            flutterwaveId: mpesaResponse.flutterwaveId
          }
        } else {
          throw new Error(mpesaResponse.responseDescription || 'M-Pesa payment initiation failed')
        }
      } catch (error: any) {
        console.error('M-Pesa (Flutterwave) error caught:', {
          message: error.message,
          stack: error.stack,
          response: error.response?.data,
          status: error.response?.status,
          code: error.code
        })
        
        // Handle timeout errors
        if (error.code === 'ECONNABORTED' || error.message.includes('timeout') || error.code === 'ETIMEDOUT') {
          return NextResponse.json(
            { 
              error: 'M-Pesa service timeout',
              message: 'The M-Pesa payment service is currently slow or unresponsive. Please try again in a few minutes.',
              retryable: true
            },
            { status: 504 }
          )
        }
        
        // Handle network errors
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED' || error.code === 'ECONNRESET') {
          return NextResponse.json(
            { 
              error: 'M-Pesa service unavailable',
              message: 'Unable to connect to M-Pesa services. Please check your internet connection and try again.',
              retryable: true
            },
            { status: 503 }
          )
        }
        
        // Handle Flutterwave-specific errors
        if (error.message?.includes('Flutterwave') || error.message?.includes('credentials')) {
          return NextResponse.json(
            { 
              error: 'M-Pesa payment failed',
              message: error.message || 'Flutterwave credentials not configured. Please add FLUTTERWAVE_PUBLIC_KEY and FLUTTERWAVE_SECRET_KEY to your .env.local file.',
              details: process.env.NODE_ENV === 'development' ? {
                originalError: error.message,
                responseData: error.response?.data
              } : undefined
            },
            { status: 500 }
          )
        }
        
        // Extract detailed error message
        let errorMessage = error.message || 'Unknown error occurred'
        
        // Try to get more details from Flutterwave API response
        if (error.response?.data) {
          if (error.response.data.message) {
            errorMessage = error.response.data.message
          } else if (error.response.data.error) {
            errorMessage = error.response.data.error
          }
        }

        console.error('M-Pesa payment error details:', {
          finalErrorMessage: errorMessage,
          originalMessage: error.message,
          response: error.response?.data,
          status: error.response?.status,
          code: error.code
        })

        return NextResponse.json(
          { 
            error: 'M-Pesa payment failed',
            message: errorMessage,
            details: process.env.NODE_ENV === 'development' ? {
              originalError: error.message,
              responseData: error.response?.data,
              statusCode: error.response?.status,
              errorCode: error.code
            } : undefined
          },
          { status: 500 }
        )
      }
    } else if (method === 'PAYPAL') {
      try {
        // Check if credentials are configured
        if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
          console.error('PayPal credentials not configured')
          return NextResponse.json(
            { 
              error: 'PayPal payment failed',
              message: 'PayPal credentials are not configured. Please check your environment variables.',
              details: 'PAYPAL_CLIENT_ID or PAYPAL_CLIENT_SECRET is missing'
            },
            { status: 500 }
          )
        }

        console.log('Creating PayPal order for:', { amount, currency, orderId })
        const paypalOrder = await createPayPalOrder(amount, currency, orderId)
        console.log('PayPal order created:', paypalOrder?.id)
        
        if (paypalOrder?.id) {
          transactionId = paypalOrder.id
          paymentStatus = 'PENDING' // PayPal payments are pending until capture
          const approvalLink = paypalOrder.links?.find((link: any) => link.rel === 'approve')
          paymentData = {
            paypalOrderId: paypalOrder.id,
            approvalUrl: approvalLink?.href
          }
          
          if (!approvalLink?.href) {
            console.warn('PayPal approval URL not found in response')
          }
        } else {
          console.error('PayPal order creation returned no ID:', paypalOrder)
          throw new Error('Failed to create PayPal order - no order ID returned')
        }
      } catch (error: any) {
        console.error('PayPal error details:', {
          message: error.message,
          code: error.code,
          response: error.response?.data,
          status: error.response?.status,
          stack: error.stack
        })
        
        // Handle timeout errors
        if (error.code === 'ECONNABORTED' || error.message?.includes('timeout') || error.code === 'ETIMEDOUT') {
          return NextResponse.json(
            { 
              error: 'PayPal service timeout',
              message: 'The PayPal payment service is currently slow or unresponsive. This is a temporary issue with the PayPal API. Please try again in a few minutes.',
              retryable: true
            },
            { status: 504 }
          )
        }
        
        // Handle network errors
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED' || error.code === 'ECONNRESET') {
          return NextResponse.json(
            { 
              error: 'PayPal service unavailable',
              message: 'Unable to connect to PayPal services. The PayPal API may be temporarily down. Please try again later or use an alternative payment method.',
              retryable: true
            },
            { status: 503 }
          )
        }
        
        // Handle authentication errors
        if (error.message?.includes('credentials') || error.message?.includes('unauthorized') || error.response?.status === 401) {
          return NextResponse.json(
            { 
              error: 'PayPal authentication failed',
              message: 'Invalid PayPal credentials. Please check your Client ID and Secret in the environment variables.',
              details: process.env.NODE_ENV === 'development' ? error.message : undefined
            },
            { status: 401 }
          )
        }
        
        return NextResponse.json(
          { 
            error: 'PayPal payment failed',
            message: error.message || error.response?.data?.message || 'Unknown error occurred while creating PayPal order',
            details: process.env.NODE_ENV === 'development' ? {
              errorMessage: error.message,
              errorCode: error.code,
              paypalResponse: error.response?.data
            } : undefined
          },
          { status: 500 }
        )
      }
    } else {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 })
    }

    // Calculate admin commission (20% of payment amount)
    const adminCommission = amount * 0.20

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        orderId,
        amount,
        currency,
        method,
        status: paymentStatus,
        transactionId,
        adminCommission,
      }
    })

    return NextResponse.json({
      ...payment,
      paymentData // Include additional payment data (approval URL, etc.)
    })
  } catch (error: any) {
    console.error('Payment error:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code
    })
    
    // Return more detailed error in development
    const errorResponse: any = {
      error: 'Payment processing failed',
      message: error.message || 'Unknown error occurred'
    }
    
    if (process.env.NODE_ENV === 'development') {
      errorResponse.details = {
        stack: error.stack,
        name: error.name,
        code: error.code
      }
    }
    
    return NextResponse.json(errorResponse, { status: 500 })
  }
}
