'use client'

import { useEffect, useState, useMemo } from 'react'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import { useCart } from '../context/CartContext'
import { getFlowerEmoji } from '../lib/flowerEmoji'

interface Product {
  id: string
  name: string
  description: string
  price: number
  currency: string
  category: string | null
  stockQuantity: number
  supplier: {
    companyName: string
    country: string
  }
  originCountry: string | null
  imageUrl: string | null
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'price-asc' | 'price-desc'>('name')
  const { addToCart } = useCart()
  const [addingToCart, setAddingToCart] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/products')
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch products')
        }
        return res.json()
      })
      .then(data => {
        // Ensure data is always an array
        if (Array.isArray(data)) {
          setProducts(data)
        } else {
          console.error('Invalid data format:', data)
          setProducts([])
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching products:', err)
        setProducts([])
        setLoading(false)
      })
  }, [])

  const categories = useMemo(() => {
    if (!Array.isArray(products)) {
      return []
    }
    const cats = new Set(products.map(p => p.category).filter(Boolean))
    return Array.from(cats).sort()
  }, [products])

  const filteredAndSortedProducts = useMemo(() => {
    if (!Array.isArray(products)) {
      return []
    }
    let filtered = products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           product.originCountry?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
      return matchesSearch && matchesCategory
    })

    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else if (sortBy === 'price-asc') {
        return a.price - b.price
      } else {
        return b.price - a.price
      }
    })

    return filtered
  }, [products, searchQuery, selectedCategory, sortBy])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-800 font-medium text-lg">Loading beautiful flowers...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />

      {/* Page Header */}
      <section className="bg-gradient-to-r from-pink-600 to-rose-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Flower Collection</h1>
            <p className="text-xl opacity-95">Discover premium flowers from around the world</p>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="py-8 bg-white shadow-sm sticky top-[73px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search flowers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                />
                <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-800 font-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Category Filter */}
            <div className="md:w-48">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                {categories && categories.filter(cat => cat !== null).map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="md:w-48">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                <option value="name">Sort by Name</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 text-sm text-gray-800 font-medium">
            Showing {filteredAndSortedProducts.length} of {products.length} products
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredAndSortedProducts.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🌷</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No flowers found</h3>
              <p className="text-gray-800 mb-6">Try adjusting your search or filters</p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('all')
                }}
                className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold shadow-md hover:shadow-lg"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAndSortedProducts.map(product => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 overflow-hidden group"
                >
                  <div className="h-64 bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center overflow-hidden relative group-hover:scale-110 transition-transform">
                    {product.imageUrl && (product.imageUrl.startsWith('http') || product.imageUrl.startsWith('/')) ? (
                      <>
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.currentTarget
                            target.style.display = 'none'
                            const parent = target.parentElement
                            if (parent && !parent.querySelector('span.fallback-emoji')) {
                              const fallback = document.createElement('span')
                              fallback.className = 'text-8xl fallback-emoji'
                              fallback.textContent = getFlowerEmoji(product.category, product.name)
                              parent.appendChild(fallback)
                            }
                          }}
                        />
                        {product.stockQuantity === 0 && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold">Out of Stock</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="text-8xl">{getFlowerEmoji(product.category, product.name)}</span>
                        {product.stockQuantity === 0 && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold">Out of Stock</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-pink-600 transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                      {product.category && (
                        <span className="ml-2 px-2 py-1 bg-pink-100 text-pink-700 text-xs font-semibold rounded whitespace-nowrap">
                          {product.category}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-800 mb-4 line-clamp-2 text-sm leading-relaxed">{product.description}</p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-900 font-medium">
                        <span className="mr-2">🏢</span>
                        <span className="truncate font-medium">{product.supplier.companyName}</span>
                      </div>
                      {product.originCountry && (
                        <div className="flex items-center text-sm text-gray-900 font-medium">
                          <span className="mr-2">📍</span>
                          <span className="font-medium">{product.originCountry}</span>
                        </div>
                      )}
                      <div className="flex items-center text-sm">
                        <span className={`font-semibold ${product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {product.stockQuantity > 0 ? `✓ In Stock (${product.stockQuantity})` : '✗ Out of Stock'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-500 bg-clip-text text-transparent">
                        {product.currency} {product.price.toFixed(2)}
                      </p>
                      <button
                        disabled={product.stockQuantity === 0 || addingToCart === product.id}
                        onClick={() => {
                          setAddingToCart(product.id)
                          addToCart({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            currency: product.currency,
                            imageUrl: product.imageUrl,
                            category: product.category,
                            stockQuantity: product.stockQuantity,
                          })
                          setTimeout(() => setAddingToCart(null), 500)
                        }}
                        className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                          product.stockQuantity > 0
                            ? 'bg-pink-600 text-white hover:bg-pink-700 shadow-md hover:shadow-lg disabled:opacity-50'
                            : 'bg-gray-300 text-gray-800 font-medium cursor-not-allowed'
                        }`}
                      >
                        {addingToCart === product.id ? 'Added!' : 'Add to Cart'}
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