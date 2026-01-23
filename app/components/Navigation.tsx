'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useCart } from '../context/CartContext'

export default function Navigation() {
  const { data: session } = useSession()
  const { getTotalItems } = useCart()
  const cartItemCount = getTotalItems()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-center space-x-2 group">
            <span className="text-3xl">🌹</span>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent group-hover:from-pink-700 group-hover:to-rose-600 transition-all">
              Merybery Flowers
            </h1>
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              href="/" 
              className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
            >
              Home
            </Link>
            <Link 
              href="/products" 
              className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
            >
              Products
            </Link>
            <Link 
              href="/suppliers" 
              className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
            >
              Suppliers
            </Link>
            <Link 
              href="/cart" 
              className="text-gray-800 hover:text-pink-600 font-medium transition-colors relative"
            >
              Cart
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-pink-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount > 9 ? '9+' : cartItemCount}
                </span>
              )}
            </Link>
            {session ? (
              <div className="flex items-center space-x-4">
                {session.user?.role === 'ADMIN' && (
                  <Link 
                    href="/admin/dashboard" 
                    className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
                  >
                    Admin
                  </Link>
                )}
                {session.user?.role === 'SUPPLIER' && (
                  <Link 
                    href="/supplier/dashboard" 
                    className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
                  >
                    Dashboard
                  </Link>
                )}
                <Link 
                  href="/orders" 
                  className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
                >
                  Orders
                </Link>
                <span className="text-gray-900 font-medium">
                  {session.user?.name || session.user?.email}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  href="/register" 
                  className="text-gray-800 hover:text-pink-600 font-medium transition-colors"
                >
                  Sign Up
                </Link>
                <Link 
                  href="/login" 
                  className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors font-medium"
                >
                  Login
                </Link>
              </div>
            )}
          </nav>
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-800 hover:text-pink-600 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-4">
              <Link 
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2"
              >
                Home
              </Link>
              <Link 
                href="/products"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2"
              >
                Products
              </Link>
              <Link 
                href="/suppliers"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2"
              >
                Suppliers
              </Link>
              <Link 
                href="/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2 relative"
              >
                Cart
                {cartItemCount > 0 && (
                  <span className="absolute left-16 top-1 bg-pink-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItemCount > 9 ? '9+' : cartItemCount}
                  </span>
                )}
              </Link>
              {session ? (
                <div className="flex flex-col space-y-3 px-2 pt-2 border-t border-gray-200">
                  {session.user?.role === 'ADMIN' && (
                    <Link 
                      href="/admin/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2"
                    >
                      Admin
                    </Link>
                  )}
                  {session.user?.role === 'SUPPLIER' && (
                    <Link 
                      href="/supplier/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2"
                    >
                      Dashboard
                    </Link>
                  )}
                  <Link 
                    href="/orders"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2"
                  >
                    Orders
                  </Link>
                  <span className="text-gray-900 font-medium py-2">
                    {session.user?.name || session.user?.email}
                  </span>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false)
                      signOut({ callbackUrl: '/' })
                    }}
                    className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium text-left"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-3 px-2">
                  <Link 
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-gray-800 hover:text-pink-600 font-medium transition-colors px-2 py-2 text-center"
                  >
                    Sign Up
                  </Link>
                  <Link 
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors font-medium text-center mx-2"
                  >
                    Login
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
