'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'

interface Payment {
  id: string
  amount: number
  currency: string
  status: string
  method: string
  adminCommission: number
  createdAt: string
  order: {
    id: string
    user: {
      name: string
      email: string
    }
  }
}

export default function AdminPaymentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    if (session?.user?.role !== 'ADMIN') {
      router.push('/')
      return
    }

    fetchPayments()
  }, [status, session, router])

  const fetchPayments = async () => {
    try {
      const response = await fetch('/api/admin/payments')
      if (response.ok) {
        const data = await response.json()
        console.log('[Admin Payments] Fetched payments:', data.length)
        setPayments(Array.isArray(data) ? data : [])
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error('[Admin Payments] Failed to fetch:', errorData)
        setError(errorData.error || 'Failed to fetch payments')
      }
    } catch (err) {
      console.error('[Admin Payments] Error:', err)
      setError('An error occurred while fetching payments')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      case 'FAILED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (status === 'loading' || loading) {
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

  const totalRevenue = payments
    .filter(p => p.status === 'COMPLETED')
    .reduce((sum, payment) => sum + payment.amount, 0)
  
  const totalCommission = payments
    .filter(p => p.status === 'COMPLETED')
    .reduce((sum, payment) => sum + (payment.adminCommission || 0), 0)

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />
      
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link 
              href="/admin/dashboard"
              className="text-pink-600 hover:text-pink-700 font-medium mb-4 inline-block"
            >
              ← Back to Dashboard
            </Link>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Payments</h1>
                <p className="text-gray-800 font-medium">View all payment transactions</p>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
                <p className="text-gray-800 text-sm font-medium mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</p>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-600">
                <p className="text-gray-800 text-sm font-medium mb-1">Admin Commission</p>
                <p className="text-3xl font-bold text-gray-900">${totalCommission.toFixed(2)}</p>
                <p className="text-xs text-gray-800 mt-1 font-medium">20% of payments</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <p className="font-medium">{error}</p>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Payment ID</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Commission</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Method</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Date</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center">
                        <div className="text-gray-900 font-semibold text-lg">No payments found</div>
                        <p className="text-gray-800 font-medium mt-2">Payments will appear here once customers make purchases.</p>
                      </td>
                    </tr>
                  ) : (
                    payments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-gray-900">{payment.id.substring(0, 8)}...</span>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-semibold text-gray-900">{payment.order?.user?.name || 'Guest User'}</div>
                            <div className="text-sm text-gray-800 font-medium">{payment.order?.user?.email || 'N/A'}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-gray-900">
                            {payment.currency} {payment.amount.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-indigo-600">
                            {payment.currency} {(payment.adminCommission || 0).toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-900 font-medium">{payment.method}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(payment.status)}`}>
                            {payment.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-900 text-sm font-medium">
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {payment.order?.id ? (
                            <Link
                              href={`/orders/${payment.order.id}`}
                              className="text-pink-600 hover:text-pink-700 font-medium text-sm"
                            >
                              View
                            </Link>
                          ) : (
                            <span className="text-gray-800 font-medium text-sm">N/A</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
