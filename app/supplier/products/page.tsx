'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'
import { getFlowerEmoji } from '../../lib/flowerEmoji'
import { getCuratedFlowerImage } from '../../lib/flowerImages'

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  currency: string
  category: string | null
  stockQuantity: number
  imageUrl: string | null
  originCountry: string | null
  createdAt: string
}

export default function ManageProductsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      } else {
        setError('Failed to fetch products')
      }
    } catch (err) {
      setError('An error occurred while fetching products')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setProducts(products.filter(p => p.id !== productId))
      } else {
        alert('Failed to delete product')
      }
    } catch (err) {
      alert('An error occurred while deleting product')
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
          <div className="mb-6 flex items-center justify-between">
            <div>
              <Link 
                href="/supplier/dashboard"
                className="text-pink-600 hover:text-pink-700 font-medium mb-4 inline-block"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Products</h1>
              <p className="text-gray-800 font-medium">View and manage all your products</p>
            </div>
            <Link
              href="/supplier/products/add"
              className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
            >
              + Add Product
            </Link>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <p className="font-medium">{error}</p>
            </div>
          )}

          {products.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">🌹</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No Products Yet</h2>
              <p className="text-gray-800 font-medium mb-6">Start by adding your first product</p>
              <Link
                href="/supplier/products/add"
                className="inline-block bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold"
              >
                Add Your First Product
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
                  <img
                    src={product.imageUrl || getCuratedFlowerImage(product.category, product.name)}
                    alt={product.name}
                    className="w-full h-48 object-cover"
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
                          fallback.className = 'text-6xl fallback-emoji'
                          fallback.textContent = product.category ? getFlowerEmoji(product.category, product.name) : '🌺'
                          parent.appendChild(fallback)
                        }
                      }
                    }}
                  />
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{product.name}</h3>
                      {product.category && (
                        <span className="ml-2 px-2 py-1 bg-pink-100 text-pink-700 text-xs font-semibold rounded whitespace-nowrap">
                          {product.category}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-800 mb-4 line-clamp-2 text-sm">{product.description || 'No description'}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-900 font-medium">Price:</span>
                        <span className="font-bold text-gray-900">
                          {product.currency} {product.price.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-900 font-medium">Stock:</span>
                        <span className={`font-bold ${product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {product.stockQuantity}
                        </span>
                      </div>
                      {product.originCountry && (
                        <div className="flex items-center text-sm text-gray-900 font-medium">
                          <span className="mr-2">📍</span>
                          <span className="font-medium">{product.originCountry}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Link
                        href={`/supplier/products/${product.id}/edit`}
                        className="flex-1 bg-pink-100 text-pink-700 px-4 py-2 rounded-lg hover:bg-pink-200 transition-colors font-medium text-center text-sm"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="flex-1 bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors font-medium text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
