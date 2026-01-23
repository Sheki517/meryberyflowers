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
  const { data: session } = useSession()
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [showRoleSelection, setShowRoleSelection] = useState(false)

  useEffect(() => {
    fetch('/api/products')
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch products')
        }
        return res.json()
      })
      .then(data => {
        if (Array.isArray(data)) {
          setFeaturedProducts(data.slice(0, 3))
        } else {
          console.error('Invalid data format:', data)
          setFeaturedProducts([])
        }
      })
      .catch(err => {
        console.error('Error fetching featured products:', err)
        setFeaturedProducts([])
      })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />

      {/* Hero Section with Role Selection */}
      <section className="relative overflow-hidden py-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-r from-pink-100/50 to-rose-100/50"></div>
        <div className="relative max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Fresh Flowers from
            <span className="block bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
              Around the World
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-800 font-medium mb-10 max-w-3xl mx-auto">
            Import and export premium flowers with our global network of trusted suppliers. 
            Quality guaranteed, delivered fresh.
          </p>

          {/* Role Selection Section */}
          {!session && (
            <div className="mb-10">
              <p className="text-lg text-gray-800 font-semibold mb-6">I am a:</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <Link
                  href="/products"
                  className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-pink-200 hover:border-pink-400 group"
                >
                  <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🛒</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Buyer</h3>
                  <p className="text-gray-800 font-medium">Shop for flowers. No account needed!</p>
                  <div className="mt-4 text-sm text-pink-600 font-semibold">Shop Now →</div>
                </Link>

                <Link
                  href="/register"
                  className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-green-200 hover:border-green-400 group"
                >
                  <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">🌺</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Supplier</h3>
                  <p className="text-gray-800 font-medium">Sell your flowers. Account required.</p>
                  <div className="mt-4 text-sm text-green-600 font-semibold">Sign Up →</div>
                </Link>

                <Link
                  href="/login"
                  className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-all border-2 border-blue-200 hover:border-blue-400 group"
                >
                  <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">👨‍💼</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Admin</h3>
                  <p className="text-gray-800 font-medium">Manage platform. Account required.</p>
                  <div className="mt-4 text-sm text-blue-600 font-semibold">Login →</div>
                </Link>
              </div>
            </div>
          )}

          {/* Quick Actions for Logged In Users */}
          {session && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="bg-gradient-to-r from-pink-600 to-rose-500 text-white px-8 py-4 rounded-xl hover:from-pink-700 hover:to-rose-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg font-semibold"
              >
                Shop Now
              </Link>
              {session.user?.role === 'SUPPLIER' && (
                <Link
                  href="/supplier/dashboard"
                  className="bg-white text-pink-600 px-8 py-4 rounded-xl hover:bg-pink-50 transition-all shadow-lg hover:shadow-xl border-2 border-pink-200 text-lg font-semibold"
                >
                  Supplier Dashboard
                </Link>
              )}
              {session.user?.role === 'ADMIN' && (
                <Link
                  href="/admin/dashboard"
                  className="bg-white text-blue-600 px-8 py-4 rounded-xl hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl border-2 border-blue-200 text-lg font-semibold"
                >
                  Admin Dashboard
                </Link>
              )}
            </div>
          )}

          {/* Quick Actions for Guests */}
          {!session && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
              <Link
                href="/products"
                className="bg-gradient-to-r from-pink-600 to-rose-500 text-white px-8 py-4 rounded-xl hover:from-pink-700 hover:to-rose-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg font-semibold"
              >
                Shop as Guest
              </Link>
              <Link
                href="/register"
                className="bg-white text-pink-600 px-8 py-4 rounded-xl hover:bg-pink-50 transition-all shadow-lg hover:shadow-xl border-2 border-pink-200 text-lg font-semibold"
              >
                Create Account
              </Link>
            </div>
          )}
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
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Global Network</h3>
              <p className="text-gray-700 text-base">Sourced from premium farms worldwide</p>
            </div>
            <div className="text-center p-6">
              <div className="text-6xl mb-6 flex justify-center">
                <span className="text-6xl">🚚</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Fast Delivery</h3>
              <p className="text-gray-700 text-base">Fresh flowers delivered to your door</p>
            </div>
            <div className="text-center p-6">
              <div className="text-6xl mb-6 flex justify-center">
                <span className="text-6xl">✨</span>
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Premium Quality</h3>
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
            <p className="text-xl text-gray-800 font-medium">Handpicked selections from our collection</p>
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
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      '🌹'
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-gray-900 group-hover:text-pink-600 transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-gray-800 mb-4 line-clamp-2 font-medium">{product.description}</p>
                    <div className="flex justify-between items-center">
                      <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                        {product.currency} {product.price.toFixed(2)}
                      </p>
                      {product.originCountry && (
                        <span className="text-sm text-gray-800 font-medium">📍 {product.originCountry}</span>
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
