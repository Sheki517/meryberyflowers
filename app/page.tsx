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
    // Redirect authenticated admins and suppliers to their dashboards
    if (status === 'authenticated' && session?.user) {
      if (session.user.role === 'ADMIN') {
        window.location.href = '/admin/dashboard'
        return
      } else if (session.user.role === 'SUPPLIER') {
        window.location.href = '/supplier/dashboard'
        return
      }
    }

    // Don't auto-show role selection - let user click "Get Started" button
    if (status === 'authenticated') {
      setShowRoleSelection(false)
    }
  }, [status, session])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showRoleSelection) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [showRoleSelection])

  // Fetch featured products
  useEffect(() => {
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

  // Welcome page for unauthenticated users with description, then role selection modal
  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-white">
        <Navigation />
        
        {/* Welcome Hero Section */}
        <section className="relative overflow-hidden py-20 md:py-32 px-4 sm:px-6 lg:px-8">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-100/30 to-rose-100/30"></div>
          <div className="relative max-w-4xl mx-auto text-center">
            <div className="text-7xl md:text-9xl mb-6 md:mb-8 animate-bounce">🌹</div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 md:mb-8 leading-tight">
              Welcome to
              <span className="block bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent mt-2">
                Merybery Flowers
              </span>
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl text-gray-800 font-medium mb-4 md:mb-6 max-w-3xl mx-auto leading-relaxed">
              Your premier destination for fresh, premium flowers from around the world
            </p>
            <p className="text-base md:text-lg text-gray-700 mb-8 md:mb-12 max-w-2xl mx-auto leading-relaxed">
              Whether you're looking to buy beautiful bouquets, sell your floral products, or manage our platform, 
              we've got everything you need. Join our global community of flower enthusiasts and suppliers.
            </p>
            <button
              onClick={() => setShowRoleSelection(true)}
              className="bg-gradient-to-r from-pink-600 to-rose-500 text-white px-8 py-4 md:px-12 md:py-5 rounded-xl hover:from-pink-700 hover:to-rose-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg md:text-xl font-semibold"
            >
              Get Started →
            </button>
          </div>
        </section>

        {/* Quick Features Preview */}
        <section className="py-12 md:py-16 bg-white/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              <div className="text-center p-6">
                <div className="text-5xl md:text-6xl mb-4">🌍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Global Selection</h3>
                <p className="text-gray-700 text-sm md:text-base">Premium flowers sourced from trusted suppliers worldwide</p>
              </div>
              <div className="text-center p-6">
                <div className="text-5xl md:text-6xl mb-4">✨</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Fresh & Quality</h3>
                <p className="text-gray-700 text-sm md:text-base">Hand-picked and carefully selected for the best quality</p>
              </div>
              <div className="text-center p-6">
                <div className="text-5xl md:text-6xl mb-4">🚀</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Platform</h3>
                <p className="text-gray-700 text-sm md:text-base">Simple tools for buyers, suppliers, and administrators</p>
              </div>
            </div>
          </div>
        </section>

        {/* Role Selection Modal */}
        {showRoleSelection && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full p-6 md:p-10 lg:p-12 relative border border-pink-100 my-auto min-h-fit max-h-[95vh] overflow-y-auto">
              <button
                onClick={() => setShowRoleSelection(false)}
                className="absolute top-4 right-4 md:top-6 md:right-6 text-gray-500 hover:text-gray-900 text-2xl md:text-3xl font-light w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors z-20"
                aria-label="Close"
              >
                ×
              </button>
              
              <div className="text-center mb-6 md:mb-10">
                <div className="text-5xl md:text-7xl mb-4 md:mb-6">🌹</div>
                <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 md:mb-3 bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                  Choose Your Role
                </h2>
                <p className="text-base md:text-xl text-gray-800 font-medium">Select how you'd like to use Merybery Flowers</p>
              </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mb-6 md:mb-8">
              {/* Buyer Option */}
              <div className="relative p-5 md:p-8 rounded-2xl border-2 border-pink-200 bg-gradient-to-br from-white to-pink-50 hover:border-pink-500 hover:shadow-2xl transition-all duration-300 text-center group overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10">
                  <div className="text-5xl md:text-6xl mb-3 md:mb-5 transform group-hover:scale-110 transition-transform">🛒</div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-pink-600 transition-colors">Buyer</h3>
                  <p className="text-gray-800 text-sm md:text-base mb-4 md:mb-6 font-medium leading-relaxed">Browse and purchase flowers</p>
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/products"
                      onClick={() => {
                        if (typeof window !== 'undefined') {
                          sessionStorage.setItem('preferredRole', 'CUSTOMER')
                        }
                        setShowRoleSelection(false)
                      }}
                      className="w-full bg-pink-600 text-white px-4 py-2.5 rounded-lg hover:bg-pink-700 transition-colors font-semibold text-sm md:text-base"
                    >
                      Continue as Guest
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => {
                        if (typeof window !== 'undefined') {
                          sessionStorage.setItem('preferredRole', 'CUSTOMER')
                        }
                        setShowRoleSelection(false)
                      }}
                      className="w-full bg-white text-pink-600 border-2 border-pink-600 px-4 py-2.5 rounded-lg hover:bg-pink-50 transition-colors font-semibold text-sm md:text-base"
                    >
                      Login / Sign Up
                    </Link>
                  </div>
                </div>
              </div>

              {/* Supplier Option */}
              <div className="relative p-5 md:p-8 rounded-2xl border-2 border-rose-200 bg-gradient-to-br from-white to-rose-50 hover:border-rose-500 hover:shadow-2xl transition-all duration-300 text-center group overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10">
                  <div className="text-5xl md:text-6xl mb-3 md:mb-5 transform group-hover:scale-110 transition-transform">🌺</div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-rose-600 transition-colors">Supplier</h3>
                  <p className="text-gray-800 text-sm md:text-base mb-4 md:mb-6 font-medium leading-relaxed">Sell your flowers and manage inventory</p>
                  <div className="flex flex-col gap-2">
                    <Link
                      href="/login"
                      onClick={() => {
                        setShowRoleSelection(false)
                      }}
                      className="w-full bg-rose-600 text-white px-4 py-2.5 rounded-lg hover:bg-rose-700 transition-colors font-semibold text-sm md:text-base"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => {
                        if (typeof window !== 'undefined') {
                          sessionStorage.setItem('preferredRole', 'SUPPLIER')
                          sessionStorage.setItem('registrationRole', 'SUPPLIER')
                        }
                        setShowRoleSelection(false)
                      }}
                      className="w-full bg-white text-rose-600 border-2 border-rose-600 px-4 py-2.5 rounded-lg hover:bg-rose-50 transition-colors font-semibold text-sm md:text-base"
                    >
                      Sign Up
                    </Link>
                  </div>
                </div>
              </div>

              {/* Admin Option */}
              <Link
                href="/login"
                onClick={() => {
                  setShowRoleSelection(false)
                }}
                className="relative p-5 md:p-8 rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-white to-purple-50 hover:border-purple-500 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 text-center group overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 rounded-full -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative z-10">
                  <div className="text-5xl md:text-6xl mb-3 md:mb-5 transform group-hover:scale-110 transition-transform">👑</div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-purple-600 transition-colors">Admin</h3>
                  <p className="text-gray-800 text-sm md:text-base mb-4 md:mb-6 font-medium leading-relaxed">Manage platform, suppliers, and orders</p>
                  <div className="w-full bg-purple-600 text-white px-4 py-2.5 rounded-lg hover:bg-purple-700 transition-colors font-semibold text-sm md:text-base inline-block">
                    Login Required
                  </div>
                </div>
              </Link>
            </div>

            <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-200 text-center">
              <p className="text-gray-700 text-sm md:text-base font-medium">
                <span className="text-pink-600 font-semibold">Buyers</span> can browse as guests or create an account • 
                <span className="text-rose-600 font-semibold"> Suppliers</span> can login or sign up • 
                <span className="text-purple-600 font-semibold"> Admins</span> must login
              </p>
            </div>
          </div>
        </div>
        )}

        <Footer />
      </div>
    )
  }

  // Normal home page for authenticated users or after closing modal
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white overflow-x-hidden">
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
