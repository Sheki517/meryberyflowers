'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'

interface Supplier {
  id: string
  companyName: string
  contactEmail: string
  phone: string | null
  country: string
  walletBalance: number
  createdAt: string
  user: {
    name: string
    email: string
  }
  _count: {
    products: number
  }
}

export default function AdminSuppliersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null)
  const [walletAmount, setWalletAmount] = useState('')
  const [walletDescription, setWalletDescription] = useState('')
  const [addingToWallet, setAddingToWallet] = useState(false)

  // Close modal on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedSupplier) {
        setSelectedSupplier(null)
        setWalletAmount('')
        setWalletDescription('')
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [selectedSupplier])

  useEffect(() => {
    if (status === 'loading') return

    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    if (session?.user?.role !== 'ADMIN') {
      router.push('/')
      return
    }

    fetchSuppliers()
  }, [status, session, router])

  const fetchSuppliers = async () => {
    try {
      const response = await fetch('/api/admin/suppliers')
      if (response.ok) {
        const data = await response.json()
        setSuppliers(data)
      } else {
        setError('Failed to fetch suppliers')
      }
    } catch (err) {
      setError('An error occurred while fetching suppliers')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (supplierId: string) => {
    if (!confirm('Are you sure you want to delete this supplier? This will also delete all their products.')) return

    try {
      const response = await fetch(`/api/admin/suppliers/${supplierId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setSuppliers(suppliers.filter(s => s.id !== supplierId))
      } else {
        alert('Failed to delete supplier')
      }
    } catch (err) {
      alert('An error occurred while deleting supplier')
    }
  }

  const handleAddToWallet = async () => {
    if (!selectedSupplier || !walletAmount) return

    const amount = parseFloat(walletAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    setAddingToWallet(true)
    try {
      const response = await fetch(`/api/admin/suppliers/${selectedSupplier.id}/wallet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount,
          description: walletDescription || `Admin deposit: $${amount.toFixed(2)}`
        })
      })

      const data = await response.json()

      if (response.ok) {
        // Update supplier in list
        setSuppliers(suppliers.map(s => 
          s.id === selectedSupplier.id 
            ? { ...s, walletBalance: data.supplier.walletBalance }
            : s
        ))
        setSelectedSupplier(null)
        setWalletAmount('')
        setWalletDescription('')
        alert(`Successfully added $${amount.toFixed(2)} to ${selectedSupplier.companyName}'s wallet`)
      } else {
        console.error('[Admin] Wallet error:', data)
        alert(data.error || 'Failed to add to wallet')
      }
    } catch (err) {
      console.error('[Admin] Wallet exception:', err)
      alert('An error occurred while adding to wallet. Please check the console for details.')
    } finally {
      setAddingToWallet(false)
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
              href="/admin/dashboard"
              className="text-pink-600 hover:text-pink-700 font-medium mb-4 inline-block"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Suppliers</h1>
            <p className="text-gray-800 font-medium">View and manage all suppliers</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <p className="font-medium">{error}</p>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Company</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Country</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Products</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Wallet Balance</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-900">Joined</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-gray-900">{supplier.companyName}</div>
                          <div className="text-sm text-gray-800 font-medium">{supplier.user.name}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-gray-800">{supplier.contactEmail}</div>
                          {supplier.phone && (
                            <div className="text-sm text-gray-800 font-medium">{supplier.phone}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-800">{supplier.country}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-gray-900">{supplier._count.products}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-green-600">
                          ${(supplier.walletBalance || 0).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-900 font-medium text-sm">
                          {new Date(supplier.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSelectedSupplier(supplier)}
                            className="bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors font-medium text-sm"
                          >
                            Add Money
                          </button>
                          <button
                            onClick={() => handleDelete(supplier.id)}
                            className="bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors font-medium text-sm"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Wallet Modal */}
      {selectedSupplier && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedSupplier(null)
              setWalletAmount('')
              setWalletDescription('')
            }
          }}
        >
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4 relative">
            <button
              onClick={() => {
                setSelectedSupplier(null)
                setWalletAmount('')
                setWalletDescription('')
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 pr-8">
              Add Money to {selectedSupplier.companyName}
            </h2>
            <p className="text-gray-800 font-medium mb-6">
              Current Balance: <span className="font-bold text-green-600">${(selectedSupplier.walletBalance || 0).toFixed(2)}</span>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-900 font-medium mb-2">
                  Amount ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-800 font-medium"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-600 font-medium"
                    placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-900 font-medium mb-2">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={walletDescription}
                  onChange={(e) => setWalletDescription(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none transition-colors text-gray-900 placeholder:text-gray-800 font-medium"
                  placeholder="Payment for order #123"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => {
                  setSelectedSupplier(null)
                  setWalletAmount('')
                  setWalletDescription('')
                }}
                className="flex-1 bg-gray-200 text-gray-800 font-medium py-3 rounded-lg hover:bg-gray-300 transition-colors"
                disabled={addingToWallet}
              >
                Cancel
              </button>
              <button
                onClick={handleAddToWallet}
                disabled={addingToWallet || !walletAmount}
                className="flex-1 bg-green-600 text-white font-medium py-3 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {addingToWallet ? 'Adding...' : 'Add Money'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
