'use client'

import { useEffect, useState } from 'react'
import Navigation from '../components/Navigation'
import Footer from '../components/Footer'
import Link from 'next/link'

interface Supplier {
  id: string
  companyName: string
  contactEmail: string
  phone: string | null
  address: string
  country: string
  createdAt: string
  user: {
    name: string
    email: string
  }
  _count: {
    products: number
  }
  products: Array<{
    id: string
    name: string
    category: string | null
  }>
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetch('/api/suppliers')
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch suppliers')
        }
        return res.json()
      })
      .then(data => {
        if (Array.isArray(data)) {
          setSuppliers(data)
        } else {
          console.error('Invalid data format:', data)
          setSuppliers([])
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching suppliers:', err)
        setSuppliers([])
        setLoading(false)
      })
  }, [])

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
            <p className="text-gray-800 text-lg font-medium">Loading suppliers...</p>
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
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Trusted Suppliers</h1>
          <p className="text-xl opacity-95">Premium flower suppliers from around the world</p>
        </div>
      </section>

      {/* Search */}
      <section className="py-8 bg-white shadow-sm sticky top-[73px] z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search suppliers by name, country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-gray-900 placeholder-gray-400"
            />
            <svg className="absolute left-3 top-3.5 h-5 w-5 text-gray-800 font-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="mt-4 text-sm text-gray-800 font-medium">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </div>
        </div>
      </section>

      {/* Suppliers Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredSuppliers.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🌍</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No suppliers found</h3>
              <p className="text-gray-800 mb-6">Try adjusting your search</p>
              <button
                onClick={() => setSearchQuery('')}
                className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold shadow-md hover:shadow-lg"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSuppliers.map(supplier => (
                <div
                  key={supplier.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{supplier.companyName}</h3>
                      <p className="text-gray-900 font-medium">{supplier.user.name}</p>
                    </div>
                    <div className="text-4xl">🌹</div>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm text-gray-800">
                      <span className="mr-2">📍</span>
                      <span className="font-medium">{supplier.country}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-800">
                      <span className="mr-2">📧</span>
                      <a 
                        href={`mailto:${supplier.contactEmail}`}
                        className="font-medium hover:text-pink-600 transition-colors"
                      >
                        {supplier.contactEmail}
                      </a>
                    </div>
                    {supplier.phone && (
                      <div className="flex items-center text-sm text-gray-800">
                        <span className="mr-2">📞</span>
                        <a 
                          href={`tel:${supplier.phone}`}
                          className="font-medium hover:text-pink-600 transition-colors"
                        >
                          {supplier.phone}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center text-sm text-gray-800">
                      <span className="mr-2">🏢</span>
                      <span className="font-medium">{supplier.address}</span>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-900 font-medium">Products Available</span>
                      <span className="text-lg font-bold text-pink-600">{supplier._count.products}</span>
                    </div>
                    {supplier.products.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-gray-800 font-medium mb-2 font-medium">Sample Products:</p>
                        <div className="flex flex-wrap gap-2">
                          {supplier.products.slice(0, 3).map(product => (
                            <span
                              key={product.id}
                              className="px-2 py-1 bg-pink-100 text-pink-700 text-xs font-semibold rounded"
                            >
                              {product.name}
                            </span>
                          ))}
                          {supplier.products.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-900 font-medium text-xs font-semibold rounded">
                              +{supplier.products.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    <Link
                      href={`/products?supplier=${supplier.id}`}
                      className="block w-full bg-pink-600 text-white text-center py-3 rounded-lg hover:bg-pink-700 transition-colors font-semibold shadow-md hover:shadow-lg"
                    >
                      View Products
                    </Link>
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
