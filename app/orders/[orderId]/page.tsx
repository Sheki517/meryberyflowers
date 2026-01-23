'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { getFlowerEmoji } from '../../lib/flowerEmoji'
import { getCuratedFlowerImage } from '../../lib/flowerImages'

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session, status } = useSession()
  const orderId = params.orderId as string
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!orderId) {
      setError('Order ID is required')
      setLoading(false)
      return
    }

    // Fetch order details
    fetch(`/api/orders?id=${orderId}`)
      .then(res => {
        if (!res.ok) {
          if (res.status === 401) {
            setError('Please log in to view your orders')
            return null
          } else if (res.status === 404) {
            setError('Order not found')
            return null
          }
          throw new Error('Failed to fetch order')
        }
        return res.json()
      })
      .then(data => {
        if (data && !data.error) {
          setOrder(data)
        } else if (data?.error) {
          setError(data.error)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching order:', err)
        setError('Failed to load order details')
        setLoading(false)
      })
  }, [orderId, status])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-800 text-lg font-medium">Loading order details...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Error</h2>
            <p className="text-gray-800 mb-8">{error}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="bg-pink-600 text-white px-8 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
              >
                Continue Shopping
              </Link>
              {!session && (
                <Link
                  href="/login"
                  className="bg-white text-pink-600 px-8 py-3 rounded-lg hover:bg-pink-50 transition-colors font-semibold border-2 border-pink-200"
                >
                  Log In
                </Link>
              )}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Order Not Found</h2>
            <p className="text-gray-800 mb-8">The order you're looking for doesn't exist.</p>
            <Link
              href="/products"
              className="inline-block bg-pink-600 text-white px-8 py-4 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'text-green-600 bg-green-50'
      case 'SHIPPED':
        return 'text-blue-600 bg-blue-50'
      case 'DELIVERED':
        return 'text-purple-600 bg-purple-50'
      case 'CANCELLED':
        return 'text-red-600 bg-red-50'
      default:
        return 'text-yellow-600 bg-yellow-50'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/products"
              className="text-pink-600 hover:text-pink-700 font-medium mb-4 inline-block"
            >
              ← Back to Products
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Order Details</h1>
            <p className="text-gray-800 font-medium">Order ID: {orderId}</p>
          </div>

          {/* Order Summary Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Summary</h2>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">Status:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900">Order Date:</span>{' '}
                    <span className="text-gray-800">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 md:mt-0 text-right">
                <p className="text-sm text-gray-800 font-medium mb-1">Total Amount</p>
                <p className="text-3xl font-bold text-pink-600">
                  {order.currency || 'USD'} {typeof order.totalAmount === 'number' ? order.totalAmount.toFixed(2) : order.totalAmount}
                </p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          {order.orderItems && order.orderItems.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Items</h2>
              <div className="space-y-4">
                {order.orderItems.map((item: any) => (
                  <div key={item.id} className="flex items-center gap-4 pb-4 border-b border-gray-200 last:border-0">
                    <img
                      src={item.product?.imageUrl || getCuratedFlowerImage(item.product?.category, item.product?.name)} 
                      alt={item.product?.name || 'Product'}
                      className="w-20 h-20 object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.currentTarget
                        const fallbackUrl = getCuratedFlowerImage(item.product?.category, item.product?.name)
                        if (target.src !== fallbackUrl) {
                          target.src = fallbackUrl
                        } else {
                          target.style.display = 'none'
                          const parent = target.parentElement
                          if (parent && !parent.querySelector('span.fallback-emoji')) {
                            const fallback = document.createElement('span')
                            fallback.className = 'text-2xl fallback-emoji'
                            fallback.textContent = item.product?.category ? getFlowerEmoji(item.product.category, item.product.name) : '🌺'
                            parent.appendChild(fallback)
                          }
                        }
                      }}
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 text-lg">{item.product?.name || 'Product'}</h3>
                      <p className="text-sm text-gray-900 font-medium">Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900 text-lg">
                        {order.currency || 'USD'} {typeof item.priceAtTime === 'number' ? item.priceAtTime.toFixed(2) : item.priceAtTime}
                      </p>
                      <p className="text-sm text-gray-900 font-medium">each</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Information */}
          {order.payments && order.payments.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Information</h2>
              <div className="space-y-4">
                {order.payments.map((payment: any) => (
                  <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-bold text-gray-900 text-base">
                          {payment.method} Payment
                        </p>
                        <p className="text-sm text-gray-800 font-medium mt-1">
                          {payment.currency || 'USD'} {typeof payment.amount === 'number' ? payment.amount.toFixed(2) : payment.amount}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        payment.status === 'COMPLETED' 
                          ? 'text-green-600 bg-green-50' 
                          : payment.status === 'FAILED'
                          ? 'text-red-600 bg-red-50'
                          : 'text-yellow-600 bg-yellow-50'
                      }`}>
                        {payment.status}
                      </span>
                    </div>
                    {payment.transactionId && (
                      <p className="text-xs text-gray-900 font-medium mt-2 font-mono">
                        Transaction ID: {payment.transactionId}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="bg-pink-600 text-white px-8 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold text-center"
            >
              Continue Shopping
            </Link>
            {session && (
              <Link
                href="/orders"
                className="bg-white text-pink-600 px-8 py-3 rounded-lg hover:bg-pink-50 transition-colors font-semibold border-2 border-pink-200 text-center"
              >
                View All Orders
              </Link>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
