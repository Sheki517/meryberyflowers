'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navigation from '../../components/Navigation'
import Footer from '../../components/Footer'

interface WithdrawalRequest {
  id: string
  amount: number
  status: string
  notes?: string | null
  createdAt: string
  processedAt?: string | null
  supplier: {
    companyName: string
    contactEmail: string
    user: {
      name: string | null
      email: string
    }
  }
}

export default function AdminWithdrawalsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [requests, setRequests] = useState<WithdrawalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!session || session.user.role !== 'ADMIN') {
      router.push('/login')
      return
    }

    fetchRequests()
  }, [status, session, router])

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/admin/withdrawals')
      if (response.ok) {
        const data = await response.json()
        setRequests(data)
      } else {
        console.error('Failed to fetch withdrawal requests')
      }
    } catch (error) {
      console.error('Error fetching withdrawal requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (id: string, action: 'APPROVE' | 'REJECT') => {
    const confirmText =
      action === 'APPROVE'
        ? 'Are you sure you want to approve this withdrawal? Make sure you have sent the payout (M-Pesa/Flutterwave/etc.) first.'
        : 'Are you sure you want to reject this withdrawal request?'

    if (!confirm(confirmText)) return

    setProcessingId(id)
    try {
      const response = await fetch(`/api/admin/withdrawals/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action })
      })

      const data = await response.json()

      if (!response.ok) {
        console.error('Error processing withdrawal:', data)
        alert(data.error || 'Failed to process withdrawal')
        return
      }

      alert(
        action === 'APPROVE'
          ? 'Withdrawal approved and wallet updated.'
          : 'Withdrawal request rejected.'
      )
      fetchRequests()
    } catch (error) {
      console.error('Error processing withdrawal request:', error)
      alert('An error occurred while processing the request.')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      <Navigation />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Withdrawal Requests
            </h1>
            <p className="text-gray-800 font-medium">
              Review and process supplier withdrawal requests.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center min-h-[40vh]">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
                <p className="text-gray-800 text-lg font-medium">Loading...</p>
              </div>
            </div>
          ) : requests.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <p className="text-gray-800 font-medium">
                No withdrawal requests yet.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Supplier
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Requested At
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {requests.map((req) => (
                      <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-gray-900">
                            {req.supplier.companyName}
                          </div>
                          <div className="text-sm text-gray-800 font-medium mt-1">
                            {req.supplier.user.name || 'N/A'} • {req.supplier.user.email}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-lg font-bold text-gray-900">
                            ${req.amount.toFixed(2)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={
                              'inline-flex px-3 py-1.5 rounded-full text-xs font-bold ' +
                              (req.status === 'PENDING'
                                ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                                : req.status === 'APPROVED'
                                ? 'bg-green-100 text-green-800 border border-green-300'
                                : 'bg-red-100 text-red-800 border border-red-300')
                            }
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                          {new Date(req.createdAt).toLocaleString()}
                        </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {req.status === 'PENDING' ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleAction(req.id, 'APPROVE')}
                              disabled={processingId === req.id}
                              className="px-5 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow-md"
                            >
                              {processingId === req.id ? 'Processing...' : 'Approve'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAction(req.id, 'REJECT')}
                              disabled={processingId === req.id}
                              className="px-5 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow-md"
                            >
                              {processingId === req.id ? 'Processing...' : 'Reject'}
                            </button>
                          </div>
                        ) : (
                          <div className="text-sm">
                            <span className="text-gray-800 font-medium">
                              {req.processedAt
                                ? `Processed: ${new Date(
                                    req.processedAt
                                  ).toLocaleString()}`
                                : 'Processed'}
                            </span>
                          </div>
                        )}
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

