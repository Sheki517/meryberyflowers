'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'

interface AdminStats {
  totalUsers: number
  totalSuppliers: number
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  totalCommission: number
  pendingOrders: number
}

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)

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

    fetchStats()
  }, [status, session, router])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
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
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-gray-800 font-medium">Manage your entire platform</p>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Total Users</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                  </div>
                  <div className="text-4xl">👥</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Suppliers</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalSuppliers}</p>
                  </div>
                  <div className="text-4xl">🌺</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-pink-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Products</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                  </div>
                  <div className="text-4xl">🌹</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Total Orders</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                  </div>
                  <div className="text-4xl">📋</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Total Revenue</p>
                    <p className="text-2xl font-bold text-gray-900">${stats.totalRevenue.toFixed(2)}</p>
                  </div>
                  <div className="text-4xl">💰</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-indigo-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Admin Commission</p>
                    <p className="text-2xl font-bold text-gray-900">${stats.totalCommission.toFixed(2)}</p>
                    <p className="text-xs text-gray-800 font-medium mt-1">20% of all payments</p>
                  </div>
                  <div className="text-4xl">💵</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-800 font-medium text-sm font-medium mb-1">Pending</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.pendingOrders}</p>
                  </div>
                  <div className="text-4xl">⚠️</div>
                </div>
              </div>
            </div>
          )}

          {/* Management Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link
              href="/admin/users"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-blue-200 hover:border-blue-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">👥</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Users</h3>
                <p className="text-gray-800 font-medium">View, edit, and manage all users</p>
              </div>
            </Link>

            <Link
              href="/admin/products"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🌹</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Products</h3>
                <p className="text-gray-800 font-medium">View and manage all products</p>
              </div>
            </Link>

            <Link
              href="/admin/suppliers"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-green-200 hover:border-green-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🌺</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Suppliers</h3>
                <p className="text-gray-800 font-medium">View and manage suppliers</p>
              </div>
            </Link>

            <Link
              href="/admin/orders"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-purple-200 hover:border-purple-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📋</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Orders</h3>
                <p className="text-gray-800 font-medium">View and update order status</p>
              </div>
            </Link>

            <Link
              href="/admin/payments"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-yellow-200 hover:border-yellow-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">💳</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Payments</h3>
                <p className="text-gray-800 font-medium">View all payment transactions</p>
              </div>
            </Link>

            <Link
              href="/admin/withdrawals"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-green-200 hover:border-green-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">💸</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Withdrawal Requests</h3>
                <p className="text-gray-800 font-medium">Review and approve supplier withdrawals</p>
              </div>
            </Link>

            <Link
              href="/admin/analytics"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-indigo-200 hover:border-indigo-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📊</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Analytics</h3>
                <p className="text-gray-800 font-medium">View platform analytics</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
