import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'SUPPLIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
      include: {
        products: true
      }
    })

    if (!supplier) {
      return NextResponse.json({ error: 'Supplier not found' }, { status: 404 })
    }

    const totalProducts = supplier.products.length
    const totalStock = supplier.products.reduce((sum, product) => sum + product.stockQuantity, 0)
    const lowStockProducts = supplier.products.filter(product => product.stockQuantity < 10).length

    // Count orders for this supplier's products
    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: {
              supplierId: supplier.id
            }
          }
        }
      }
    })
    const totalOrders = orders.length

    return NextResponse.json({
      totalProducts,
      totalStock,
      lowStockProducts,
      totalOrders
    })
  } catch (error) {
    console.error('Error fetching supplier stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
