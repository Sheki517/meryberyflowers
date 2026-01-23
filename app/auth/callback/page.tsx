'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function AuthCallbackPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Wait for session to be ready
    if (status === 'loading') return

    // If not authenticated, redirect to login
    if (status === 'unauthenticated') {
      router.push('/login')
      return
    }

    // Check for registration role in sessionStorage
    const handleRoleAssignment = async () => {
      try {
        const registrationRole = typeof window !== 'undefined' 
          ? sessionStorage.getItem('registrationRole') 
          : null

        if (registrationRole && session?.user?.email) {
          // Update user role in database
          const response = await fetch('/api/auth/set-role', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ role: registrationRole })
          })

          if (response.ok) {
            // Clear sessionStorage
            sessionStorage.removeItem('registrationRole')

            // Redirect based on role
            if (registrationRole === 'SUPPLIER') {
              router.push('/supplier/onboard')
              return
            }
          } else {
            console.error('Failed to set user role')
          }
        }

        // Default redirect to home
        router.push('/')
      } catch (err) {
        console.error('Error handling role assignment:', err)
        setError('An error occurred. Redirecting...')
        setTimeout(() => router.push('/'), 2000)
      } finally {
        setLoading(false)
      }
    }

    if (status === 'authenticated') {
      handleRoleAssignment()
    }
  }, [status, session, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mb-4"></div>
          <p className="text-gray-800 text-lg font-medium">Setting up your account...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg font-medium">{error}</p>
        </div>
      </div>
    )
  }

  return null
}
