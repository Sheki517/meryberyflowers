'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Navigation from './components/Navigation'
import Footer from './components/Footer'

interface Product {
  id: string
  name: string
  description: string
  price: number
  currency: string
  imageUrl: string | null
  originCountry: string | null
}

export default function Home() {
  const { data: session, status } = useSession()
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [showRoleSelection, setShowRoleSelection] = useState(false)

  useEffect(() => {
    // Show role selection for unauthenticated users
    if (status === 'unauthenticated') {
      setShowRoleSelection(true)
    } else {
      setShowRoleSelection(false)
    }

    fetch('/api/products')
      .then(async res => {
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}))
          console.error('Products API error:', res.status, errorData)
          throw new Error(errorData.message || `Failed to fetch products (${res.status})`)
        }
        return res.json()
      })
      .then(data => {
        // Handle both array and object with error property
        if (Array.isArray(data)) {
          // Get first 3 products as featured
          setFeaturedProducts(data.slice(0, 3))
        } else if (data.error) {
          console.error('Products API returned error:', data.error, data.message)
          setFeaturedProducts([])
        } else {
          console.error('Invalid data format:', data)
          setFeaturedProducts([])
        }
      })
      .catch(err => {
        console.error('Error fetching featured products:', err)
        setFeaturedProducts([])
      })
  }, [status])

  // Role Selection Modal
  if (showRoleSelection && status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        
        {/* Role Selection Modal */}
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full p-8 relative">
            <button
              onClick={() => setShowRoleSelection(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl font-bold"
            >
              ×
            </button>
            
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">🌹</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Merybery Flowers</h2>
              <p className="text-lg text-gray-700">Please select your role to continue</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Buyer Option */}
              <Link
                href="/products"
                onClick={() => {
                  // Store role preference for future registration
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('preferredRole', 'CUSTOMER')
                  }
                  setShowRoleSelection(false)
                }}
                className="p-6 rounded-xl border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-white hover:border-pink-400 hover:shadow-lg transition-all transform hover:-translate-y-1 text-center group"
              >
                <div className="text-5xl mb-4">🛒</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-pink-600">Buyer</h3>
                <p className="text-gray-700 text-sm mb-4">Browse and purchase flowers without an account</p>
                <div className="text-pink-600 font-semibold">Continue as Guest →</div>
              </Link>

              {/* Supplier Option */}
              <Link
                href="/register"
                onClick={() => {
                  // Store role preference for registration
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('preferredRole', 'SUPPLIER')
                    sessionStorage.setItem('registrationRole', 'SUPPLIER')
                  }
                  setShowRoleSelection(false)
                }}
                className="p-6 rounded-xl border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-white hover:border-pink-400 hover:shadow-lg transition-all transform hover:-translate-y-1 text-center group"
              >
                <div className="text-5xl mb-4">🌺</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-pink-600">Supplier</h3>
                <p className="text-gray-700 text-sm mb-4">Sell your flowers and manage inventory</p>
                <div className="text-pink-600 font-semibold">Sign Up Required →</div>
              </Link>

              {/* Admin Option */}
              <Link
                href="/login"
                onClick={() => {
                  // Note: Admin role cannot be self-assigned for security
                  // Admins must be assigned by existing admins
                  setShowRoleSelection(false)
                }}
                className="p-6 rounded-xl border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-white hover:border-pink-400 hover:shadow-lg transition-all transform hover:-translate-y-1 text-center group"
              >
                <div className="text-5xl mb-4">👑</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-pink-600">Admin</h3>
                <p className="text-gray-700 text-sm mb-4">Manage platform, suppliers, and orders</p>
                <div className="text-pink-600 font-semibold">Login Required →</div>
              </Link>
            </div>

            <div className="mt-6 text-center text-sm text-gray-600">
              <p>Buyers can browse without an account • Suppliers and Admins must login</p>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    )
  }

  // Normal home page for authenticated users or after closing modal
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-100/50 to-rose-100/50"></div>
        <div className="relative max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Fresh Flowers from
            <span className="block bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
              Around the World
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-10 max-w-3xl mx-auto">
            Import and export premium flowers with our global network of trusted suppliers. 
            Quality guaranteed, delivered fresh.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="bg-gradient-to-r from-pink-600 to-rose-500 text-white px-8 py-4 rounded-xl hover:from-pink-700 hover:to-rose-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg font-semibold"
            >
              Shop Now
            </Link>
            <Link
              href="/suppliers"
              className="bg-white text-pink-600 px-8 py-4 rounded-xl hover:bg-pink-50 transition-all shadow-lg hover:shadow-xl border-2 border-pink-200 text-lg font-semibold"
            >
              Browse Suppliers
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-6xl mb-6 flex justify-center">
                <span className="text-6xl">🌍</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-400">Global Network</h3>
              <p className="text-gray-700 text-base">Sourced from premium farms worldwide</p>
            </div>
            <div className="text-center p-6">
              <div className="text-6xl mb-6 flex justify-center">
                <span className="text-6xl">🚚</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-400">Fast Delivery</h3>
              <p className="text-gray-700 text-base">Fresh flowers delivered to your door</p>
            </div>
            <div className="text-center p-6">
              <div className="text-6xl mb-6 flex justify-center">
                <span className="text-6xl">✨</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-400">Premium Quality</h3>
              <p className="text-gray-700 text-base">Hand-picked and carefully selected</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-gradient-to-b from-white to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Flowers</h2>
            <p className="text-xl text-gray-700">Handpicked selections from our collection</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProducts.length > 0 ? (
              featuredProducts.map(product => (
                <Link
                  key={product.id}
                  href="/products"
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 overflow-hidden group"
                >
                  <div className="h-64 bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center text-8xl group-hover:scale-110 transition-transform">
                    {product.imageUrl || '🌹'}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-gray-900 group-hover:text-pink-600 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-gray-700 mb-4 line-clamp-2">{product.description}</p>
                    <div className="flex justify-between items-center">
                      <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                        {product.currency} {product.price.toFixed(2)}
                      </p>
                      {product.originCountry && (
                        <span className="text-sm text-gray-700 font-medium">📍 {product.originCountry}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <>
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
                    <div className="h-64 bg-gray-200 rounded mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="text-center mt-12">
            <Link
              href="/products"
              className="inline-block bg-pink-600 text-white px-8 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-pink-600 to-rose-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Brighten Someone's Day?</h2>
          <p className="text-xl mb-8 opacity-90">
            Browse our extensive collection of premium flowers from around the world
          </p>
          <Link
            href="/products"
            className="inline-block bg-white text-pink-600 px-8 py-4 rounded-xl hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg font-semibold"
          >
            Explore Collection
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
