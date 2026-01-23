'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import Link from 'next/link'

export default function OrdersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      router.push('/login?callbackUrl=/orders')
      return
    }

    // Fetch user's orders
    fetch('/api/orders')
      .then(res => {
        if (!res.ok) {
          if (res.status === 401) {
            setError('Please log in to view your orders')
            return null
          }
          throw new Error('Failed to fetch orders')
        }
        return res.json()
      })
      .then(data => {
        if (data && !data.error) {
          setOrders(Array.isArray(data) ? data : [])
        } else if (data?.error) {
          setError(data.error)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching orders:', err)
        setError('Failed to load orders')
        setLoading(false)
      })
  }, [session, status, router])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-800 text-lg font-medium">Loading your orders...</p>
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
            <Link
              href="/login"
              className="inline-block bg-pink-600 text-white px-8 py-4 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              Log In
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Orders</h1>
            <p className="text-gray-800 font-medium">View and track your order history</p>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No Orders Yet</h2>
              <p className="text-gray-800 font-medium mb-8">You haven't placed any orders yet.</p>
              <Link
                href="/products"
                className="inline-block bg-pink-600 text-white px-8 py-4 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <h3 className="text-xl font-bold text-gray-900">Order #{order.id.slice(-8)}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-800 mb-2 font-medium">
                        Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      {order.orderItems && order.orderItems.length > 0 && (
                        <p className="text-sm text-gray-800 font-medium">
                          {order.orderItems.length} item{order.orderItems.length !== 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col md:items-end gap-2">
                      <p className="text-2xl font-bold text-pink-600">
                        {order.currency || 'USD'} {typeof order.totalAmount === 'number' ? order.totalAmount.toFixed(2) : order.totalAmount}
                      </p>
                      <Link
                        href={`/orders/${order.id}`}
                        className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition-colors font-semibold text-center"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                  {order.payments && order.payments.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-800 font-medium">
                        Payment: {order.payments[0].method} -{' '}
                        <span className={
                          order.payments[0].status === 'COMPLETED'
                            ? 'text-green-600 font-bold'
                            : order.payments[0].status === 'FAILED'
                            ? 'text-red-600 font-bold'
                            : 'text-yellow-600 font-bold'
                        }>
                          {order.payments[0].status}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
