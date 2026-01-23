import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

export async function GET() {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        },
        products: {
          select: {
            id: true,
            name: true,
            category: true
          }
        },
        _count: {
          select: {
            products: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(suppliers)
  } catch (error) {
    console.error('Error fetching suppliers:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch suppliers',
        message: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { companyName, contactEmail, phone, address, country } = await request.json()

    if (!companyName || !contactEmail || !address || !country) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Find user by email (either from session or from contactEmail)
    let user
    if (session) {
      user = await prisma.user.findUnique({
        where: { email: session.user.email }
      })
    } else {
      // If not logged in, try to find user by contactEmail
      user = await prisma.user.findUnique({
        where: { email: contactEmail }
      })
    }

    if (!user) {
      return NextResponse.json({ error: 'User not found. Please register first.' }, { status: 404 })
    }

    // Check if user already has a supplier profile
    const existingSupplier = await prisma.supplier.findUnique({
      where: { userId: user.id }
    })

    if (existingSupplier) {
      return NextResponse.json({ error: 'Supplier profile already exists' }, { status: 400 })
    }

    // Ensure user role is SUPPLIER
    if (user.role !== 'SUPPLIER') {
      await prisma.user.update({
        where: { id: user.id },
        data: { role: 'SUPPLIER' }
      })
    }

    // Create supplier profile
    const supplier = await prisma.supplier.create({
      data: {
        userId: user.id,
        companyName,
        contactEmail,
        phone: phone || null,
        address,
        country
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({ 
      supplier,
      message: 'Supplier profile created successfully'
    })
  } catch (error) {
    console.error('Error creating supplier:', error)
    return NextResponse.json(
      { 
        error: 'Failed to create supplier profile',
        message: error instanceof Error ? error.message : 'Unknown error'
      }, 
      { status: 500 }
    )
  }
}
