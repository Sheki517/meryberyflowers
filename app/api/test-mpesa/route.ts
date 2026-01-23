import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function GET(request: NextRequest) {
  try {
    const consumerKey = process.env.MPESA_CONSUMER_KEY
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET
    
    if (!consumerKey || !consumerSecret) {
      return NextResponse.json({
        error: 'Credentials not found',
        hasKey: !!consumerKey,
        hasSecret: !!consumerSecret
      }, { status: 400 })
    }

    // Trim and verify
    const trimmedKey = consumerKey.trim()
    const trimmedSecret = consumerSecret.trim()
    
    // Create auth header
    const auth = Buffer.from(`${trimmedKey}:${trimmedSecret}`).toString('base64')
    
    console.log('Testing M-Pesa OAuth with credentials:', {
      keyLength: trimmedKey.length,
      secretLength: trimmedSecret.length,
      keyFirst10: trimmedKey.substring(0, 10),
      keyLast10: trimmedKey.substring(trimmedKey.length - 10),
      secretFirst10: trimmedSecret.substring(0, 10),
      secretLast10: trimmedSecret.substring(trimmedSecret.length - 10),
      authHeaderLength: auth.length
    })

    // Make OAuth request
    const response = await axios.get(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${auth}`
        },
        timeout: 30000,
        validateStatus: () => true // Don't throw on any status
      }
    )

    return NextResponse.json({
      success: response.status === 200,
      status: response.status,
      statusText: response.statusText,
      hasAccessToken: !!response.data?.access_token,
      error: response.data?.error || response.data?.error_description || null,
      fullResponse: response.data,
      credentialInfo: {
        keyLength: trimmedKey.length,
        secretLength: trimmedSecret.length,
        keyMatches: trimmedKey === 'xZKtP8faPOOZWF1E7FnlQRcSLpva0iEAeS7XpPB5cEAEAPpX',
        secretMatches: trimmedSecret === 'ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa'
      }
    })
  } catch (error: any) {
    return NextResponse.json({
      error: 'Test failed',
      message: error.message,
      stack: error.stack
    }, { status: 500 })
  }
}
