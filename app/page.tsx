'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Navigation from './components/Navigation'
import Footer from './components/Footer'
import { getFlowerEmoji } from './lib/flowerEmoji'

interface Product {
  id: string
  name: string
  description: string
  price: number
  currency: string
  category: string | null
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
      <section className="relative overflow-hidden py-28 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-50 via-rose-50/50 to-pink-100/30"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(236,72,153,0.1),transparent_50%)]"></div>
        <div className="relative max-w-7xl mx-auto text-center">
          <div className="mb-6 inline-block">
            <span className="text-6xl animate-bounce" style={{ animationDuration: '2s' }}>🌺</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 leading-tight tracking-tight">
            Fresh Flowers from
            <span className="block bg-gradient-to-r from-pink-600 via-rose-500 to-pink-600 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
              Around the World
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 font-medium mb-12 max-w-3xl mx-auto leading-relaxed">
            Import and export premium flowers with our global network of trusted suppliers. 
            <span className="block mt-2 text-lg text-gray-600">Quality guaranteed, delivered fresh to your door.</span>
          </p>

          {/* Role Selection Section */}
          {!session && (
            <div className="mb-12">
              <p className="text-lg text-gray-700 font-semibold mb-8">I am a:</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto">
                <Link
                  href="/products"
                  className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-pink-200 hover:border-pink-400 group p-8 transform hover:-translate-y-2"
                >
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <span className="text-5xl">🛒</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-pink-600 transition-colors">Buyer</h3>
                  <p className="text-gray-700 font-medium mb-4 leading-relaxed">Shop for flowers. No account needed!</p>
                  <div className="flex items-center text-pink-600 font-semibold group-hover:translate-x-1 transition-transform duration-300">
                    <span className="text-sm">Shop Now</span>
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>

                <Link
                  href="/register"
                  className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-green-200 hover:border-green-400 group p-8 transform hover:-translate-y-2"
                >
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <span className="text-5xl">🌺</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">Supplier</h3>
                  <p className="text-gray-700 font-medium mb-4 leading-relaxed">Sell your flowers. Account required.</p>
                  <div className="flex items-center text-green-600 font-semibold group-hover:translate-x-1 transition-transform duration-300">
                    <span className="text-sm">Sign Up</span>
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>

                <Link
                  href="/login"
                  className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-blue-200 hover:border-blue-400 group p-8 transform hover:-translate-y-2"
                >
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <span className="text-5xl">👨‍💼</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">Admin</h3>
                  <p className="text-gray-700 font-medium mb-4 leading-relaxed">Manage platform. Account required.</p>
                  <div className="flex items-center text-blue-600 font-semibold group-hover:translate-x-1 transition-transform duration-300">
                    <span className="text-sm">Login</span>
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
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
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 hover:shadow-lg transition-all duration-300 group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-md mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <span className="text-5xl">🌍</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Global Network</h3>
              <p className="text-gray-700 leading-relaxed">Sourced from premium farms worldwide, connecting you with the finest flowers from every corner of the globe</p>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-lg transition-all duration-300 group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-md mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <span className="text-5xl">🚚</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Fast Delivery</h3>
              <p className="text-gray-700 leading-relaxed">Fresh flowers delivered to your door with care, ensuring they arrive in perfect condition</p>
            </div>
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-pink-50 hover:shadow-lg transition-all duration-300 group">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-md mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <span className="text-5xl">✨</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Premium Quality</h3>
              <p className="text-gray-700 leading-relaxed">Hand-picked and carefully selected, each flower meets our strict quality standards</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-gradient-to-b from-white via-pink-50/30 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="text-5xl">🌸</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
              Featured <span className="bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">Flowers</span>
            </h2>
            <p className="text-xl text-gray-700 max-w-2xl mx-auto leading-relaxed">
              Handpicked selections from our premium collection, sourced from the finest farms around the world
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {featuredProducts.length > 0 ? (
              featuredProducts.map((product, index) => (
                <Link
                  key={product.id}
                  href="/products"
                  className="group relative bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-3 overflow-hidden border border-gray-100"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Image Container with Gradient Overlay */}
                  <div className="relative h-80 bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 overflow-hidden">
                    {product.imageUrl && (product.imageUrl.startsWith('http') || product.imageUrl.startsWith('/')) ? (
                      <>
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => {
                            const target = e.currentTarget
                            target.style.display = 'none'
                            const parent = target.parentElement
                            if (parent && !parent.querySelector('span.fallback-emoji')) {
                              const fallback = document.createElement('span')
                              fallback.className = 'text-9xl fallback-emoji opacity-60'
                              fallback.textContent = getFlowerEmoji(product.category, product.name)
                              parent.appendChild(fallback)
                            }
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <span className="text-9xl opacity-60 group-hover:opacity-80 group-hover:scale-110 transition-all duration-300">
                          {getFlowerEmoji(product.category, product.name)}
                        </span>
                      </div>
                    )}
                    {/* Category Badge */}
                    {product.category && (
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md">
                        <span className="text-xs font-bold text-pink-600 uppercase tracking-wide">{product.category}</span>
                      </div>
                    )}
                    {/* Origin Badge */}
                    {product.originCountry && (
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                        <span className="text-xs">📍</span>
                        <span className="text-xs font-semibold text-gray-700">{product.originCountry}</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="p-6 lg:p-8">
                    <h3 className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-pink-600 transition-colors duration-300 line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-gray-700 mb-6 line-clamp-2 leading-relaxed min-h-[3rem]">
                      {product.description}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                          {product.currency} {product.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center text-pink-600 font-semibold group-hover:translate-x-1 transition-transform duration-300">
                        <span className="text-sm">View Details</span>
                        <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  
                  {/* Hover Effect Overlay */}
                  <div className="absolute inset-0 border-2 border-pink-200 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                </Link>
              ))
            ) : (
              <>
                {[1, 2, 3].map(i => (
                  <div key={i} className="bg-white rounded-3xl shadow-lg p-6 animate-pulse border border-gray-100">
                    <div className="h-80 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl mb-6"></div>
                    <div className="h-7 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="text-center mt-16">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 to-rose-500 text-white px-10 py-4 rounded-xl hover:from-pink-700 hover:to-rose-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg font-semibold"
            >
              <span>View All Products</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-br from-pink-600 via-rose-500 to-pink-600 text-white relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
        ></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-6">
            <span className="text-6xl">💐</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to Brighten Someone's Day?</h2>
          <p className="text-xl md:text-2xl mb-10 opacity-95 leading-relaxed max-w-2xl mx-auto">
            Browse our extensive collection of premium flowers from around the world. 
            <span className="block mt-2">Every bouquet tells a story.</span>
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-3 bg-white text-pink-600 px-10 py-5 rounded-xl hover:bg-gray-50 transition-all shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 text-lg font-bold"
          >
            <span>Explore Collection</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
