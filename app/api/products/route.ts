import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

export async function GET() {
  try {
    console.log('Fetching products...')
    console.log('DATABASE_URL:', process.env.DATABASE_URL || 'not set')
    
    const products = await prisma.product.findMany({
      include: {
        supplier: {
          select: { companyName: true, country: true }
        }
      }
    })
    
    console.log(`Found ${products.length} products`)
    return NextResponse.json(products)
  } catch (error) {
    console.error('Error fetching products:', error)
    // Return more detailed error information in development
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    const errorStack = error instanceof Error ? error.stack : undefined
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch products',
        message: errorMessage,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'SUPPLIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name, description, price, currency, category, stockQuantity, imageUrl, originCountry } = await request.json()

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        currency,
        category,
        stockQuantity,
        supplierId: supplier.id,
        imageUrl,
        originCountry
      }
    })

    return NextResponse.json(product)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'SUPPLIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { productId, stockQuantity } = await request.json()

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    const product = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!product || product.supplierId !== supplier.id) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { stockQuantity }
    })

    return NextResponse.json(updatedProduct)
  } catch (error) {
    console.error('Error updating product stock:', error)
    return NextResponse.json(
      { error: 'Failed to update stock' },
      { status: 500 }
    )
  }
}