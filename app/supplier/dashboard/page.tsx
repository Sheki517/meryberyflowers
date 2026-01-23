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
}

export default function SupplierDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<SupplierStats | null>(null)
  const [loading, setLoading] = useState(true)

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
  }, [status, session, router])

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/supplier/stats')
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
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Supplier Dashboard</h1>
            <p className="text-gray-800 font-medium">Manage your products, inventory, and orders</p>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-pink-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">Total Products</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
                  </div>
                  <div className="text-4xl">🌺</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">Total Stock</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalStock}</p>
                  </div>
                  <div className="text-4xl">📦</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">Low Stock</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.lowStockProducts}</p>
                  </div>
                  <div className="text-4xl">⚠️</div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium mb-1">Total Orders</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
                  </div>
                  <div className="text-4xl">📋</div>
                </div>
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
                <p className="text-gray-700 font-medium">Add a new flower product to your catalog</p>
              </div>
            </Link>

            <Link
              href="/supplier/products"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🌹</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Products</h3>
                <p className="text-gray-700 font-medium">View, edit, and manage your products</p>
              </div>
            </Link>

            <Link
              href="/supplier/inventory"
              className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
            >
              <div className="text-center">
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📊</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Manage Inventory</h3>
                <p className="text-gray-700 font-medium">Update stock levels and locations</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
