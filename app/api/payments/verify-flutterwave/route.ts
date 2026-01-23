import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

/**
 * Verify Flutterwave transaction status
 * GET /api/payments/verify-flutterwave?id=9961235
 * GET /api/payments/verify-flutterwave?tx_ref=ORDER-xxx
 * GET /api/payments/verify-flutterwave?flw_ref=1803299129
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const transactionId = searchParams.get('id')
    const txRef = searchParams.get('tx_ref')
    const flwRef = searchParams.get('flw_ref')
    
    if (!transactionId && !txRef && !flwRef) {
      return NextResponse.json(
        { 
          error: 'Transaction identifier required',
          message: 'Use one of: ?id=9961235 or ?tx_ref=ORDER-xxx or ?flw_ref=1803299129',
          examples: {
            byId: '/api/payments/verify-flutterwave?id=9961235',
            byTxRef: '/api/payments/verify-flutterwave?tx_ref=ORDER-cmkqcwq27000erscyaxxleiku-1769141060012',
            byFlwRef: '/api/payments/verify-flutterwave?flw_ref=1803299129'
          }
        },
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

    // If tx_ref or flw_ref provided, we need to search for the transaction
    // Flutterwave doesn't have a direct search endpoint, so we'll try to verify by ID first
    // and suggest checking server logs for the transaction ID
    
    let verifyId = transactionId

    // If only tx_ref or flw_ref provided, we need to find the transaction ID
    // Unfortunately, Flutterwave doesn't have a search by tx_ref endpoint
    // So we'll return helpful error message
    if (!verifyId && (txRef || flwRef)) {
      return NextResponse.json(
        { 
          error: 'Cannot search by tx_ref or flw_ref directly',
          message: 'Flutterwave API requires the numeric transaction ID. Check your server logs for the Flutterwave ID, or use the transaction ID from the Flutterwave email.',
          hint: 'Look for "Flutterwave ID: XXXX" in your server logs after making a payment',
          alternative: 'Check your server terminal logs - you should see: "Flutterwave ID: 9961235" after payment initiation'
        },
        { status: 400 }
      )
    }

    console.log('Verifying Flutterwave transaction:', verifyId)

    // Flutterwave Transaction Verification API
    // Try to verify with the provided ID
    let response
    try {
      response = await axios.get(
        `https://api.flutterwave.com/v3/transactions/${verifyId}/verify`,
        {
          headers: {
            'Authorization': `Bearer ${flwSecretKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000,
          validateStatus: () => true // Don't throw on any status
        }
      )
    } catch (axiosError: any) {
      console.error('Axios error verifying transaction:', axiosError.message)
      throw axiosError
    }

    // Check if transaction was found
    if (response.status === 404 || !response.data?.data) {
      return NextResponse.json(
        { 
          error: 'Transaction not found',
          message: `No transaction found with ID: ${verifyId}`,
          troubleshooting: {
            step1: 'Check if you\'re using the correct transaction ID from Flutterwave email',
            step2: 'Verify you\'re using Test API keys (not Live keys)',
            step3: 'Check your server logs for the actual Flutterwave transaction ID',
            step4: 'Make sure the transaction was created in the same Flutterwave account as your API keys'
          },
          howToFindId: {
            fromEmail: 'Look for transaction ID in Flutterwave email (usually a number like 9961235)',
            fromLogs: 'Check server terminal after payment - look for "Flutterwave ID: XXXX"',
            fromDashboard: 'Go to Flutterwave Dashboard → Transactions → Find the transaction'
          }
        },
        { status: 404 }
      )
    }

    const transaction = response.data.data

    return NextResponse.json({
      success: true,
      transaction: {
        id: transaction.id,
        tx_ref: transaction.tx_ref,
        flw_ref: transaction.flw_ref,
        status: transaction.status,
        amount: transaction.amount,
        currency: transaction.currency,
        customer: transaction.customer,
        created_at: transaction.created_at,
        payment_type: transaction.payment_type,
        processor_response: transaction.processor_response,
        card: transaction.card,
        account: transaction.account
      },
      message: response.data.message || 'Transaction found'
    })
  } catch (error: any) {
    console.error('Error verifying Flutterwave transaction:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    })

    if (error.response?.status === 404) {
      return NextResponse.json(
        { 
          error: 'Transaction not found',
          message: `No transaction found with the provided ID. Check your server logs for the correct Flutterwave transaction ID.`,
          troubleshooting: 'Look for "Flutterwave ID: XXXX" in your server terminal after making a payment'
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { 
        error: 'Failed to verify transaction',
        message: error.response?.data?.message || error.message,
        details: error.response?.data
      },
      { status: 500 }
    )
  }
}
