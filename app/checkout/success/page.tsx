'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'
import Link from 'next/link'

function CheckoutSuccessContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const paymentId = searchParams.get('paymentId')
  const token = searchParams.get('token') // PayPal token
  const pending = searchParams.get('pending') === 'true'
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Handle PayPal callback
  useEffect(() => {
    if (token && orderId) {
      // Capture PayPal payment
      fetch('/api/payments/paypal-capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: token
        }),
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            // Reload order details
            if (orderId) {
              fetch(`/api/orders?id=${orderId}`)
                .then(res => {
                  if (!res.ok) return null
                  return res.json()
                })
                .then(orderData => {
                  if (orderData && !orderData.error) {
                    setOrder(orderData)
                  }
                  setLoading(false)
                })
                .catch(err => {
                  console.error('Error fetching order after PayPal capture:', err)
                  setLoading(false)
                })
            } else {
              setLoading(false)
            }
          } else {
            setLoading(false)
          }
        })
        .catch(err => {
          console.error('PayPal capture error:', err)
          setLoading(false)
        })
    }
  }, [token, orderId])

  useEffect(() => {
    if (orderId) {
      // Fetch order details
      fetch(`/api/orders?id=${orderId}`)
        .then(res => {
          if (!res.ok) {
            // Handle error responses
            if (res.status === 401) {
              console.error('Unauthorized: Could not fetch order details')
            } else if (res.status === 404) {
              console.error('Order not found')
            }
            return null
          }
          return res.json()
        })
        .then(data => {
          if (data && !data.error) {
            setOrder(data)
          }
          setLoading(false)
        })
        .catch(err => {
          console.error('Error fetching order:', err)
          setLoading(false)
        })
    } else {
      setLoading(false)
    }
  }, [orderId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-800 text-lg font-medium">Loading...</p>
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
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-6xl mb-6">{pending ? '⏳' : '✅'}</div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              {pending ? 'Payment Pending' : 'Payment Successful!'}
            </h1>
            <p className="text-xl text-gray-900 font-medium mb-8">
              {pending 
                ? 'Your M-Pesa payment request has been sent. Please complete the payment on your phone.'
                : 'Thank you for your purchase. Your order has been confirmed.'}
            </p>

            {orderId && (
              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <p className="text-sm text-gray-800 font-medium mb-2">Order ID</p>
                <p className="text-lg font-bold text-gray-900">{orderId}</p>
              </div>
            )}

            {order && order.totalAmount !== undefined && (
              <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
                <h3 className="font-bold text-gray-900 mb-4">Order Details</h3>
                <div className="space-y-2 text-gray-800">
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span className="font-bold">
                      {order.currency || 'KES'}{' '}
                      {typeof order.totalAmount === 'number'
                        ? order.totalAmount.toFixed(2)
                        : order.totalAmount}
                    </span>
                  </div>
                  {order.status && (
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-bold text-green-600">{order.status}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="bg-pink-600 text-white px-8 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
              >
                Continue Shopping
              </Link>
              {orderId && (
                <Link
                  href={`/orders/${orderId}`}
                  className="bg-white text-pink-600 px-8 py-3 rounded-lg hover:bg-pink-50 transition-colors font-semibold border-2 border-pink-200"
                >
                  View Order
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
          <Navigation />
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
              <p className="text-gray-800 text-lg font-medium">Loading...</p>
            </div>
          </div>
          <Footer />
        </div>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  )
}
