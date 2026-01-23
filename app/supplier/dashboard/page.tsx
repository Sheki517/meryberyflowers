'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'

interface SupplierStats {
  totalProducts: number
  totalStock: number
  lowStockProducts: number
  totalOrders: number
  walletBalance: number
}

interface WithdrawalRequest {
  id: string
  amount: number
  status: string
  notes?: string | null
  createdAt: string
  processedAt?: string | null
}

export default function SupplierDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<SupplierStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawNotes, setWithdrawNotes] = useState('')
  const [submittingWithdraw, setSubmittingWithdraw] = useState(false)
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([])

  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    if (session?.user?.role !== 'SUPPLIER') {
      router.push('/')
      return
    }

    fetchStats()
    fetchWithdrawalRequests()

    // Auto-refresh every 30 seconds to show updated withdrawal status and balance
    const interval = setInterval(() => {
      fetchStats()
      fetchWithdrawalRequests()
    }, 30000)

    return () => clearInterval(interval)
  }, [status, session, router])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/supplier/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        const errorData = await response.json()
        console.error('[Supplier Dashboard] Error response:', errorData)
        alert('Failed to load dashboard stats. Please refresh the page.')
      }
    } catch (error) {
      console.error('[Supplier Dashboard] Error fetching stats:', error)
      alert('An error occurred while loading dashboard. Please refresh the page.')
    } finally {
      setLoading(false)
    }
  }

  const fetchWithdrawalRequests = async () => {
    try {
      const response = await fetch('/api/supplier/withdrawals')
      if (response.ok) {
        const data = await response.json()
        setWithdrawalRequests(data.withdrawalRequests || [])
        // Update wallet balance from response if stats haven't loaded yet
        if (data.walletBalance !== undefined && !stats) {
          setStats(prev => prev ? { ...prev, walletBalance: data.walletBalance } : null)
        }
      }
    } catch (error) {
      console.error('[Supplier Dashboard] Error fetching withdrawal requests:', error)
    }
  }

  const handleRequestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!withdrawAmount) return

    const amount = parseFloat(withdrawAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    if (stats && amount > stats.walletBalance) {
      alert('Requested amount exceeds your available wallet balance')
      return
    }

    setSubmittingWithdraw(true)
    try {
      const response = await fetch('/api/supplier/withdrawals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount,
          notes: withdrawNotes
        })
      })

      const data = await response.json()

      if (!response.ok) {
        console.error('[Supplier Dashboard] Withdrawal request error:', data)
        alert(data.error || 'Failed to submit withdrawal request')
        return
      }

      alert('Withdrawal request submitted! The admin will review and process it.')
      setShowWithdrawModal(false)
      setWithdrawAmount('')
      setWithdrawNotes('')
      // Refresh stats and withdrawal requests
      fetchStats()
      fetchWithdrawalRequests()
    } catch (error) {
      console.error('[Supplier Dashboard] Error submitting withdrawal request:', error)
      alert('An error occurred while submitting your request. Please try again.')
    } finally {
      setSubmittingWithdraw(false)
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />
      
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Supplier Dashboard</h1>
            <p className="text-gray-800 font-medium">Manage your products, inventory, and orders</p>
          </div>

          {/* Wallet Balance Card */}
          {stats && (
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-8 mb-8 text-white">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <p className="text-green-100 text-sm font-medium mb-2">Wallet Balance</p>
                  <p className="text-4xl font-bold">${(stats.walletBalance || 0).toFixed(2)}</p>
                  <p className="text-green-100 text-sm mt-2">Available for withdrawal</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-6xl opacity-80">💰</div>
                  <button
                    type="button"
                    onClick={() => setShowWithdrawModal(true)}
                    disabled={!stats.walletBalance || stats.walletBalance <= 0}
                    className="inline-flex items-center gap-2 bg-white text-green-700 px-6 py-3 rounded-lg font-semibold shadow-md hover:bg-green-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Request Withdrawal</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-pink-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Total Products</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                  </div>
                  <div className="text-4xl">🌺</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Total Stock</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalStock}</p>
                  </div>
                  <div className="text-4xl">📦</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Low Stock</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.lowStockProducts}</p>
                  </div>
                  <div className="text-4xl">⚠️</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Total Orders</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                  </div>
                  <div className="text-4xl">📋</div>
                </div>
              </div>
            </div>
          )}

          {/* Withdrawal Requests History */}
          {withdrawalRequests.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Withdrawal Requests</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-900 uppercase">Amount</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-900 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-900 uppercase">Requested</th>
                      <th className="px-4 py-3 text-left text-xs font-bold text-gray-900 uppercase">Processed</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {withdrawalRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-gray-900">
                          ${req.amount.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={
                              'inline-flex px-3 py-1 rounded-full text-xs font-bold ' +
                              (req.status === 'PENDING'
                                ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                                : req.status === 'APPROVED'
                                ? 'bg-green-100 text-green-800 border border-green-300'
                                : 'bg-red-100 text-red-800 border border-red-300')
                            }
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800 font-medium">
                          {new Date(req.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-800 font-medium">
                          {req.processedAt ? new Date(req.processedAt).toLocaleString() : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/supplier/products/add"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">➕</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Add Product</h3>
                <p className="text-gray-900 font-medium">Add a new flower product to your catalog</p>
              </div>
            </Link>

            <Link
              href="/supplier/products"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🌹</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Products</h3>
                <p className="text-gray-900 font-medium">View, edit, and manage your products</p>
              </div>
            </Link>

            <Link
              href="/supplier/inventory"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📊</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Inventory</h3>
                <p className="text-gray-900 font-medium">Update stock levels and locations</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Withdrawal Request Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button
              type="button"
              onClick={() => setShowWithdrawModal(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Withdrawal</h2>
            <p className="text-gray-800 font-medium mb-4">
              Enter the amount you would like to withdraw from your wallet.
            </p>
            <form onSubmit={handleRequestWithdrawal} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Amount (USD)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-600 font-medium"
                  placeholder="Enter amount to withdraw"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={withdrawNotes}
                  onChange={(e) => setWithdrawNotes(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-600 font-medium resize-none"
                  placeholder="Add any details for the admin..."
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-800 font-medium hover:bg-gray-50"
                  disabled={submittingWithdraw}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingWithdraw}
                  className="px-5 py-2 rounded-lg bg-pink-600 text-white font-semibold hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingWithdraw ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
