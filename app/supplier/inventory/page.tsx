'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'

interface Product {
  id: string
  name: string
  category: string | null
  stockQuantity: number
  imageUrl: string | null
}

export default function InventoryPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)
  const [stockUpdates, setStockUpdates] = useState<Record<string, number>>({})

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

    fetchProducts()
  }, [status, session, router])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/supplier/products')
      if (response.ok) {
        const data = await response.json()
        setProducts(data)
        // Initialize stock updates with current values
        const updates: Record<string, number> = {}
        data.forEach((product: Product) => {
          updates[product.id] = product.stockQuantity
        })
        setStockUpdates(updates)
      } else {
        setError('Failed to fetch products')
      }
    } catch (err) {
      setError('An error occurred while fetching products')
    } finally {
      setLoading(false)
    }
  }

  const handleStockChange = (productId: string, value: string) => {
    const numValue = parseInt(value) || 0
    setStockUpdates({
      ...stockUpdates,
      [productId]: numValue
    })
  }

  const handleUpdateStock = async (productId: string) => {
    const newStock = stockUpdates[productId]
    if (newStock === undefined || newStock < 0) {
      alert('Please enter a valid stock quantity')
      return
    }

    setUpdating(productId)

    try {
      const response = await fetch('/api/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          productId,
          stockQuantity: newStock
        })
      })

      if (response.ok) {
        // Update local state
        setProducts(products.map(p => 
          p.id === productId ? { ...p, stockQuantity: newStock } : p
        ))
        alert('Stock updated successfully!')
      } else {
        alert('Failed to update stock')
      }
    } catch (err) {
      alert('An error occurred while updating stock')
    } finally {
      setUpdating(null)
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
          <div className="mb-6">
            <Link 
              href="/supplier/dashboard"
              className="text-pink-600 hover:text-pink-700 font-medium mb-4 inline-block"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Inventory</h1>
            <p className="text-gray-800 font-medium">Update stock levels for your products</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <p className="font-medium">{error}</p>
            </div>
          )}

          {products.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No Products Yet</h2>
              <p className="text-gray-800 font-medium mb-6">Add products to manage inventory</p>
              <Link
                href="/supplier/products/add"
                className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
              >
                Add Product
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Product</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Current Stock</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">New Stock</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Status</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <img
                              src={product.imageUrl || getCuratedFlowerImage(product.category, product.name)}
                              alt={product.name}
                              className="w-12 h-12 object-cover rounded-lg mr-4"
                              onError={(e) => {
                                const target = e.currentTarget
                                const fallbackUrl = getCuratedFlowerImage(product.category, product.name)
                                if (target.src !== fallbackUrl) {
                                  target.src = fallbackUrl
                                } else {
                                  target.style.display = 'none'
                                  const parent = target.parentElement
                                  if (parent && !parent.querySelector('span.fallback-emoji')) {
                                    const fallback = document.createElement('span')
                                    fallback.className = 'text-2xl fallback-emoji'
                                    fallback.textContent = product.category ? getFlowerEmoji(product.category, product.name) : '🌺'
                                    parent.appendChild(fallback)
                                  }
                                }
                              }}
                            />
                            <span className="font-semibold text-gray-900">{product.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`font-bold ${product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {product.stockQuantity}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="number"
                            min="0"
                            value={stockUpdates[product.id] ?? product.stockQuantity}
                            onChange={(e) => handleStockChange(product.id, e.target.value)}
                            className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none text-gray-900"
                          />
                        </td>
                        <td className="px-6 py-4">
                          {product.stockQuantity < 10 ? (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleUpdateStock(product.id)}
                            disabled={updating === product.id || stockUpdates[product.id] === product.stockQuantity}
                            className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {updating === product.id ? 'Updating...' : 'Update'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
