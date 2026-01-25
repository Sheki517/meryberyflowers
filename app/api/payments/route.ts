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

// M-Pesa Daraja API Configuration
const MPESA_BASE_URL = process.env.MPESA_ENV === 'production' 
  ? 'https://api.safaricom.co.ke' 
  : 'https://sandbox.safaricom.co.ke'

// Get M-Pesa OAuth Access Token
async function getMpesaAccessToken(): Promise<string> {
  const consumerKey = process.env.MPESA_CONSUMER_KEY
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET
  
  if (!consumerKey || !consumerSecret) {
    throw new Error('M-Pesa credentials not configured. Please add MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET to your .env.local file.')
  }

  // Trim any whitespace from credentials (common issue from copy-paste)
  const trimmedKey = consumerKey.trim()
  const trimmedSecret = consumerSecret.trim()
  
  // Create base64 encoded credentials
  const credentials = Buffer.from(`${trimmedKey}:${trimmedSecret}`).toString('base64')
  
  const oauthUrl = `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`
  
  console.log('=== M-PESA OAUTH REQUEST ===')
  console.log('URL:', oauthUrl)
  console.log('Consumer Key length:', trimmedKey.length)
  console.log('Consumer Secret length:', trimmedSecret.length)
  console.log('Consumer Key starts with:', trimmedKey.substring(0, 10))
  console.log('Base64 credentials length:', credentials.length)

  try {
    const response = await axios.get(oauthUrl, {
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000,
      validateStatus: () => true // Don't throw on any status
    })

    console.log('=== M-PESA OAUTH RESPONSE ===')
    console.log('Status:', response.status)
    console.log('Response:', JSON.stringify(response.data, null, 2))
    
    if (response.status !== 200) {
      const errorMsg = response.data?.error_description || 
                      response.data?.error || 
                      response.data?.message ||
                      `HTTP ${response.status}: ${response.statusText}`
      throw new Error(`M-Pesa OAuth failed (${response.status}): ${errorMsg}`)
    }
    
    if (response.data.access_token) {
      console.log('Access token received, length:', response.data.access_token.length)
      return response.data.access_token
    } else {
      throw new Error('Failed to get M-Pesa access token: ' + JSON.stringify(response.data))
    }
  } catch (error: any) {
    console.error('=== M-PESA OAUTH ERROR DETAILS ===')
    console.error('Error message:', error.message)
    console.error('Error code:', error.code)
    console.error('Status:', error.response?.status)
    console.error('Status text:', error.response?.statusText)
    console.error('Response data:', JSON.stringify(error.response?.data, null, 2))
    console.error('Request URL:', oauthUrl)
    console.error('Base URL:', MPESA_BASE_URL)
    console.error('Consumer Key present:', !!trimmedKey)
    console.error('Consumer Secret present:', !!trimmedSecret)
    console.error('Consumer Key length:', trimmedKey?.length || 0)
    console.error('Consumer Secret length:', trimmedSecret?.length || 0)
    console.error('Full error object:', JSON.stringify({
      message: error.message,
      code: error.code,
      response: error.response ? {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      } : null,
      request: error.request ? {
        method: error.config?.method,
        url: error.config?.url,
        headers: error.config?.headers
      } : null
    }, null, 2))
    
    // Extract detailed error message
    let errorMsg = error.message
    if (error.response?.data) {
      errorMsg = error.response.data.error_description || 
                 error.response.data.error || 
                 error.response.data.message ||
                 JSON.stringify(error.response.data)
    }
    
    // Preserve original error details
    const enhancedError: any = new Error(`M-Pesa authentication failed: ${errorMsg}`)
    enhancedError.status = error.response?.status
    enhancedError.responseData = error.response?.data
    enhancedError.originalError = error
    throw enhancedError
  }
}

// Currency conversion helper
function convertToKES(amount: number, fromCurrency: string): number {
  if (fromCurrency.toUpperCase() === 'KES') {
    return amount
  }
  
  // Exchange rates (can be configured via env vars or use defaults)
  const usdToKesRate = parseFloat(process.env.USD_TO_KES_RATE || '135') // Default: 1 USD = 135 KES
  
  const exchangeRates: Record<string, number> = {
    USD: usdToKesRate,
    EUR: parseFloat(process.env.EUR_TO_KES_RATE || '145'), // Default: 1 EUR = 145 KES
    GBP: parseFloat(process.env.GBP_TO_KES_RATE || '170'), // Default: 1 GBP = 170 KES
  }
  
  const rate = exchangeRates[fromCurrency.toUpperCase()] || usdToKesRate // Default to USD rate
  const kesAmount = amount * rate
  
  console.log(`Converting ${amount} ${fromCurrency} to KES: ${kesAmount.toFixed(2)} KES (rate: ${rate} KES per ${fromCurrency})`)
  
  return kesAmount
}

// M-Pesa STK Push function (via Daraja API)
async function initiateMpesaSTKPush(phoneNumber: string, amount: number, currency: string, orderId: string) {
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

  // Convert amount to KES if needed (M-Pesa only accepts KES)
  const kesAmount = convertToKES(amount, currency)
  
  console.log('Initiating M-Pesa Daraja STK Push:', {
    originalPhone: phoneNumber,
    formattedPhone,
    originalAmount: amount,
    originalCurrency: currency,
    kesAmount: kesAmount.toFixed(2),
    orderId
  })

  try {
    // Get access token
    const accessToken = await getMpesaAccessToken()
    
    // Get required M-Pesa parameters
    const shortCode = process.env.MPESA_SHORTCODE || '174379' // Default sandbox shortcode
    const passkey = process.env.MPESA_PASSKEY || 'bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919' // Default sandbox passkey
    // Use MPESA_CALLBACK_URL if set, otherwise construct from NEXTAUTH_URL
    // For local testing with ngrok, set MPESA_CALLBACK_URL in .env.local to your ngrok URL
    const callbackUrl = process.env.MPESA_CALLBACK_URL || 
      `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/mpesa-callback`
    
    // Generate timestamp (YYYYMMDDHHmmss format)
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hours = String(now.getHours()).padStart(2, '0')
    const minutes = String(now.getMinutes()).padStart(2, '0')
    const seconds = String(now.getSeconds()).padStart(2, '0')
    const timestamp = `${year}${month}${day}${hours}${minutes}${seconds}`
    
    // Generate password (base64 encoded shortcode + passkey + timestamp)
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString('base64')
    
    // Generate unique transaction reference
    const accountReference = `ORDER-${orderId}`
    const transactionDesc = `Payment for order ${orderId} (${amount} ${currency})`
    
    // M-Pesa requires amount in KES and as integer (no decimals)
    const mpesaAmount = Math.round(kesAmount)
    
    const stkPushPayload = {
      BusinessShortCode: shortCode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: mpesaAmount,
      PartyA: formattedPhone,
      PartyB: shortCode,
      PhoneNumber: formattedPhone,
      CallBackURL: callbackUrl,
      AccountReference: accountReference,
      TransactionDesc: transactionDesc
    }

    console.log('=== M-PESA DARAJA STK PUSH REQUEST ===')
    console.log('Endpoint:', `${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`)
    console.log('Payload:', JSON.stringify(stkPushPayload, null, 2))

    const response = await axios.post(
      `${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
      stkPushPayload,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    )

    console.log('=== M-PESA DARAJA STK PUSH RESPONSE ===')
    console.log('Response:', JSON.stringify(response.data, null, 2))

    if (response.data.ResponseCode === '0') {
      console.log('=== M-PESA STK PUSH SUCCESS ===')
      console.log('CheckoutRequestID:', response.data.CheckoutRequestID)
      console.log('CustomerMessage:', response.data.CustomerMessage)
      
      return {
        checkoutRequestID: response.data.CheckoutRequestID,
        responseCode: response.data.ResponseCode,
        responseDescription: response.data.ResponseDescription,
        customerMessage: response.data.CustomerMessage,
        merchantRequestID: response.data.MerchantRequestID
      }
    } else {
      const errorMsg = response.data.ResponseDescription || response.data.errorMessage || 'Failed to initiate M-Pesa payment'
      console.error('=== M-PESA STK PUSH FAILED ===')
      console.error('ResponseCode:', response.data.ResponseCode)
      console.error('ResponseDescription:', response.data.ResponseDescription)
      throw new Error(errorMsg)
    }
  } catch (error: any) {
    console.error('=== M-PESA DARAJA ERROR ===')
    console.error('Error Message:', error.message)
    
    if (error.response) {
      console.error('Response Status:', error.response.status)
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2))
      
      const errorMsg = error.response.data?.errorMessage || 
                      error.response.data?.ResponseDescription || 
                      error.response.data?.error_description ||
                      error.message
      throw new Error(`M-Pesa payment failed: ${errorMsg}`)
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
        const mpesaResponse = await initiateMpesaSTKPush(phoneNumber, amount, currency, orderId)
        
        if (mpesaResponse.responseCode === '0') {
          transactionId = mpesaResponse.checkoutRequestID
          paymentStatus = 'PENDING' // M-Pesa payments are pending until webhook
          paymentData = {
            checkoutRequestID: mpesaResponse.checkoutRequestID,
            customerMessage: mpesaResponse.customerMessage,
            merchantRequestID: mpesaResponse.merchantRequestID,
            responseDescription: mpesaResponse.responseDescription
          }
        } else {
          throw new Error(mpesaResponse.responseDescription || 'M-Pesa payment initiation failed')
        }
      } catch (error: any) {
        console.error('M-Pesa (Daraja) error caught:', {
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
        // Check preserved error details first (from getMpesaAccessToken)
        const responseData = error.responseData || error.response?.data
        const statusCode = error.status || error.response?.status
        
        let errorMessage = error.message || 'Unknown error occurred'
        
        // Try to get more details from M-Pesa API response
        if (responseData) {
          if (responseData.error_description) {
            errorMessage = responseData.error_description
          } else if (responseData.message) {
            errorMessage = responseData.message
          } else if (responseData.error) {
            errorMessage = responseData.error
          } else if (typeof responseData === 'string') {
            errorMessage = responseData
          }
        }

        console.error('=== M-PESA PAYMENT ERROR (OUTER CATCH) ===')
        console.error('Error message:', error.message)
        console.error('Error status:', error.status || error.response?.status)
        console.error('Error code:', error.code)
        console.error('Response data:', error.responseData || error.response?.data)
        console.error('Original error:', error.originalError || error)
        console.error('Full error details:', JSON.stringify({
          message: error.message,
          status: error.status || error.response?.status,
          code: error.code,
          responseData: error.responseData || error.response?.data,
          originalError: error.originalError ? {
            message: error.originalError.message,
            response: error.originalError.response?.data
          } : null
        }, null, 2))
        
        console.error('M-Pesa payment error details:', {
          finalErrorMessage: errorMessage,
          originalMessage: error.message,
          response: responseData,
          status: statusCode,
          code: error.code,
          hasResponseData: !!responseData,
          hasStatus: !!statusCode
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
