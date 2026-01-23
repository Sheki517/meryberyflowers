'use client'

import { useCart } from '../context/CartContext'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import Link from 'next/link'
import { getFlowerEmoji } from '../lib/flowerEmoji'
import { getCuratedFlowerImage } from '../lib/flowerImages'

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotalPrice, getTotalItems } = useCart()

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-gray-900 font-medium mb-8">Start adding beautiful flowers to your cart!</p>
            <Link
              href="/products"
              className="inline-block bg-pink-600 text-white px-8 py-4 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              Browse Products
            </Link>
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
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900">Shopping Cart</h1>
            <button
              onClick={clearCart}
              className="text-pink-600 hover:text-pink-700 font-medium"
            >
              Clear Cart
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map(item => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl shadow-lg p-6 flex flex-col sm:flex-row gap-4"
                >
                  <div className="h-32 w-32 bg-gradient-to-br from-pink-100 to-rose-100 rounded-lg flex items-center justify-center text-5xl flex-shrink-0 overflow-hidden">
                    <img 
                      src={item.imageUrl || getCuratedFlowerImage(item.category, item.name)} 
                      alt={item.name} 
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.currentTarget
                        const fallbackUrl = getCuratedFlowerImage(item.category, item.name)
                        if (target.src !== fallbackUrl) {
                          target.src = fallbackUrl
                        } else {
                          target.style.display = 'none'
                          const parent = target.parentElement
                          if (parent && !parent.querySelector('span.fallback-emoji')) {
                            const fallback = document.createElement('span')
                            fallback.className = 'text-5xl fallback-emoji'
                            fallback.textContent = getFlowerEmoji(item.category, item.name)
                            parent.appendChild(fallback)
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{item.name}</h3>
                    <p className="text-2xl font-bold text-pink-600 mb-4">
                      {item.currency} {item.price.toFixed(2)}
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-3 py-1 text-gray-900 font-medium hover:bg-gray-100"
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="px-4 py-1 text-gray-900 font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1 text-gray-900 font-medium hover:bg-gray-100"
                          disabled={item.quantity >= item.stockQuantity}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-600 hover:text-red-700 font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900">
                      {item.currency} {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-800 font-medium">
                    <span>Items ({getTotalItems()})</span>
                    <span className="font-semibold">{cartItems[0]?.currency || 'USD'} {getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-800 font-medium">
                    <span>Shipping</span>
                    <span className="font-semibold">Free</span>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-xl font-bold text-gray-900">
                      <span>Total</span>
                      <span className="text-pink-600">{cartItems[0]?.currency || 'USD'} {getTotalPrice().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <Link
                  href="/checkout"
                  className="block w-full bg-gradient-to-r from-pink-600 to-rose-500 text-white py-4 rounded-lg hover:from-pink-700 hover:to-rose-600 transition-all font-semibold text-lg shadow-lg hover:shadow-xl text-center"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  href="/products"
                  className="block text-center mt-4 text-pink-600 hover:text-pink-700 font-medium"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
