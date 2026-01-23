'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useCart } from '../context/CartContext'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import { useRouter } from 'next/navigation'

type PaymentMethod = 'PAYPAL' | 'MPESA' | null

export default function CheckoutPage() {
  const { data: session } = useSession()
  const { cartItems, getTotalPrice, clearCart } = useCart()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const total = getTotalPrice()
  const currency = cartItems[0]?.currency || 'USD'

  const handlePayment = async () => {
    if (!paymentMethod) {
      setError('Please select a payment method')
      return
    }

    // Guest checkout validation
    if (!session) {
      if (!guestName || !guestEmail) {
        setError('Please enter your name and email for guest checkout')
        return
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
        setError('Please enter a valid email address')
        return
      }
    }

    if (paymentMethod === 'MPESA' && !phoneNumber) {
      setError('Please enter your M-Pesa phone number')
      return
    }

    if (paymentMethod === 'MPESA' && !/^254\d{9}$/.test(phoneNumber.replace(/\s+/g, ''))) {
      setError('Please enter a valid M-Pesa phone number (format: 254XXXXXXXXX)')
      return
    }

    setProcessing(true)
    setError(null)

    try {
      // First create the order (works for both authenticated and guest users)
      let orderResponse
      try {
        orderResponse = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            items: cartItems.map(item => ({
              productId: item.id,
              quantity: item.quantity,
              price: item.price,
            })),
            totalAmount: total,
            currency: currency,
            ...(!session && {
              guestName,
              guestEmail
            })
          }),
        })
      } catch (fetchError) {
        throw new Error('Network error: Unable to connect to server. Please check if the server is running.')
      }

      if (!orderResponse.ok) {
        let errorData
        try {
          errorData = await orderResponse.json()
        } catch {
          errorData = { error: `Server error (${orderResponse.status})` }
        }
        throw new Error(errorData.error || errorData.message || 'Failed to create order')
      }

      const order = await orderResponse.json()

      // Then process payment
      let paymentResponse
      try {
        paymentResponse = await fetch('/api/payments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId: order.id,
            method: paymentMethod,
            amount: total,
            currency: currency,
            phoneNumber: paymentMethod === 'MPESA' ? phoneNumber : undefined,
          }),
        })
      } catch (fetchError) {
        throw new Error('Network error: Unable to process payment. Please check your connection and try again.')
      }

      if (!paymentResponse.ok) {
        let errorData: any = {}
        let errorText = ''
        
        // Try to get response as text first (in case it's not JSON)
        try {
          errorText = await paymentResponse.text()
          console.log('Payment API error response (raw):', errorText)
          
          // Try to parse as JSON
          if (errorText) {
            try {
              errorData = JSON.parse(errorText)
            } catch {
              // If not JSON, use the text as error message
              errorData = { error: errorText || `Payment error (${paymentResponse.status})` }
            }
          } else {
            errorData = { error: `Payment error (${paymentResponse.status})` }
          }
        } catch (parseError) {
          console.error('Failed to read error response:', parseError)
          errorData = { error: `Payment error (${paymentResponse.status}): ${paymentResponse.statusText}` }
        }
        
        console.error('Payment API error:', {
          status: paymentResponse.status,
          statusText: paymentResponse.statusText,
          errorData: errorData,
          rawResponse: errorText
        })
        
        // Provide more helpful error messages
        let errorMessage = 'Payment failed'
        
        // If errorData is empty or just {}, try to get message from status
        if (!errorData || Object.keys(errorData).length === 0) {
          if (paymentResponse.status === 500) {
            errorMessage = 'Internal server error. Please check server logs for details.'
          } else if (paymentResponse.status === 404) {
            errorMessage = 'Payment endpoint not found. Please check your server configuration.'
          } else if (paymentResponse.status === 401) {
            errorMessage = 'Authentication failed. Please check your payment credentials.'
          } else if (paymentResponse.status === 400) {
            errorMessage = 'Invalid payment request. Please check your payment details.'
          } else {
            errorMessage = `Payment error (${paymentResponse.status}): ${paymentResponse.statusText || 'Unknown error'}`
          }
          
          // If we have raw text, include it
          if (errorText && errorText.trim()) {
            errorMessage += ` - ${errorText.substring(0, 200)}`
          }
        } else {
          // Use error data if available
          errorMessage = errorData.error || errorData.message || 'Payment failed'
          
          // Add details if available
          if (errorData.details) {
            if (typeof errorData.details === 'string') {
              errorMessage += `: ${errorData.details}`
            } else if (errorData.details.errorMessage) {
              errorMessage += `: ${errorData.details.errorMessage}`
            } else if (errorData.details.originalError) {
              errorMessage += `: ${errorData.details.originalError}`
            }
          }
          
          // Add message from errorData if it exists and is different
          if (errorData.message && errorData.message !== errorMessage) {
            errorMessage = `${errorMessage} - ${errorData.message}`
          }
          
          // Special handling for M-Pesa errors
          if (errorData.error === 'M-Pesa payment failed' || errorData.error?.includes('M-Pesa')) {
            if (errorData.message) {
              errorMessage = `M-Pesa payment failed: ${errorData.message}`
            }
          }
          
          // Special handling for authentication errors
          if (errorData.error === 'PayPal authentication failed' || paymentResponse.status === 401) {
            errorMessage = 'PayPal credentials are invalid. Please check your PayPal Client ID and Secret in the configuration.'
          }
        }
        
        throw new Error(errorMessage)
      }

      const payment = await paymentResponse.json()

      // Handle PayPal redirect
      if (paymentMethod === 'PAYPAL' && payment.paymentData?.approvalUrl) {
        // Redirect to PayPal for approval
        window.location.href = payment.paymentData.approvalUrl
        return
      }

      // For M-Pesa, show success message (payment is pending)
      if (paymentMethod === 'MPESA') {
        clearCart()
        router.push(`/checkout/success?orderId=${order.id}&paymentId=${payment.id}&pending=true`)
        return
      }

      // Clear cart and redirect to success page
      clearCart()
      router.push(`/checkout/success?orderId=${order.id}&paymentId=${payment.id}`)
    } catch (err) {
      console.error('Payment error:', err)
      const errorMessage = err instanceof Error 
        ? err.message 
        : 'An error occurred while processing your payment. Please try again.'
      setError(errorMessage)
      setProcessing(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-gray-800 mb-8">Add items to your cart before checkout</p>
            <a
              href="/products"
              className="inline-block bg-pink-600 text-white px-8 py-4 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              Browse Products
            </a>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Guest Checkout Form */}
            {!session && (
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Guest Checkout</h2>
                  <p className="text-gray-800 font-medium mb-6">No account needed! Just enter your details.</p>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="guestName" className="block text-sm font-medium text-gray-900 mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="guestName"
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-800 font-medium"
                        placeholder="John Doe"
                      />
                    </div>

                    <div>
                      <label htmlFor="guestEmail" className="block text-sm font-medium text-gray-900 mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="guestEmail"
                        type="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        required
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-800 font-medium"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method Selection */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Method</h2>
                
                <div className="space-y-4">
                  {/* PayPal Option */}
                  <div
                    onClick={() => setPaymentMethod('PAYPAL')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      paymentMethod === 'PAYPAL'
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-300 hover:border-pink-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-3xl">💳</div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">PayPal</h3>
                          <p className="text-sm text-gray-900 font-medium">Pay securely with PayPal</p>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === 'PAYPAL'
                            ? 'border-pink-600 bg-pink-600'
                            : 'border-gray-300'
                        }`}
                      >
                        {paymentMethod === 'PAYPAL' && (
                          <div className="w-3 h-3 rounded-full bg-white"></div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* M-Pesa Option */}
                  <div
                    onClick={() => setPaymentMethod('MPESA')}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      paymentMethod === 'MPESA'
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-300 hover:border-pink-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-3xl">📱</div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">M-Pesa</h3>
                          <p className="text-sm text-gray-900 font-medium">Pay with M-Pesa mobile money</p>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          paymentMethod === 'MPESA'
                            ? 'border-pink-600 bg-pink-600'
                            : 'border-gray-300'
                        }`}
                      >
                        {paymentMethod === 'MPESA' && (
                          <div className="w-3 h-3 rounded-full bg-white"></div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* M-Pesa Phone Number Input */}
                {paymentMethod === 'MPESA' && (
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      M-Pesa Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="254712345678"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder:text-gray-600 font-medium"
                    />
                    <p className="mt-2 text-xs text-gray-800 font-medium">
                      Enter your M-Pesa number in format: 254XXXXXXXXX
                    </p>
                  </div>
                )}

                {error && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 font-medium">{error}</p>
                    {error.includes('M-Pesa') && (
                      <div className="mt-2 text-sm text-red-700">
                        <p className="font-semibold">M-Pesa Payment Issue</p>
                        {error.includes('busy') || error.includes('System is busy') ? (
                          <div className="mt-1">
                            <p className="font-medium">⚠️ M-Pesa API is temporarily unavailable</p>
                            <p className="mt-1">This is a temporary issue with M-Pesa's servers, not your code. Please:</p>
                            <ul className="mt-2 list-disc list-inside space-y-1">
                              <li>Wait a few minutes and try again</li>
                              <li>Check M-Pesa service status</li>
                              <li>Use PayPal as an alternative payment method</li>
                            </ul>
                          </div>
                        ) : (
                          <div className="mt-1">
                            <p className="mt-1">Common causes:</p>
                            <ul className="mt-2 list-disc list-inside space-y-1">
                              <li>Invalid phone number format (use: 254XXXXXXXXX or 0XXXXXXXXX)</li>
                              <li>M-Pesa API credentials not configured correctly</li>
                              <li>Network connectivity issues</li>
                              <li>Check server logs for detailed error information</li>
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                    {(error.includes('timeout') || error.includes('unavailable') || error.includes('taking too long')) && (
                      <div className="mt-2 text-sm text-red-700">
                        <p className="font-semibold">The payment service is currently experiencing issues.</p>
                        <p className="mt-1">Please try again in a few minutes, or contact support if the problem persists.</p>
                      </div>
                    )}
                    {error.includes('Network error') && (
                      <div className="mt-2 text-sm text-red-700">
                        <p className="font-semibold">Connection Problem</p>
                        <p className="mt-1">Please ensure your development server is running. Try:</p>
                        <ul className="mt-2 list-disc list-inside space-y-1">
                          <li>Check if the server is running (look for "Ready" message)</li>
                          <li>Restart the server: <code className="bg-red-100 px-1 rounded">npm run dev</code></li>
                          <li>Check the server URL matches your browser</li>
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Summary</h2>
                <div className="space-y-2">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex justify-between text-gray-800">
                      <span>{item.name} x{item.quantity}</span>
                      <span className="font-medium">
                        {currency} {(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-200 mt-4 pt-4">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Total</span>
                    <span className="text-pink-600">{currency} {total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Checkout Button */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <button
                  onClick={handlePayment}
                  disabled={processing || !paymentMethod}
                  className={`w-full py-4 rounded-lg font-semibold text-lg transition-all ${
                    processing || !paymentMethod
                      ? 'bg-gray-300 text-gray-800 font-medium cursor-not-allowed'
                      : 'bg-gradient-to-r from-pink-600 to-rose-500 text-white hover:from-pink-700 hover:to-rose-600 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {processing ? 'Processing...' : `Pay ${currency} ${total.toFixed(2)}`}
                </button>
                <a
                  href="/cart"
                  className="block text-center mt-4 text-pink-600 hover:text-pink-700 font-medium"
                >
                  ← Back to Cart
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
