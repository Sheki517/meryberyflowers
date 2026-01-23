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
    type SupplierProduct = (typeof supplier.products)[number]
    const totalStock = supplier.products.reduce(
      (sum: number, product: SupplierProduct) => sum + product.stockQuantity,
      0
    )
    const lowStockProducts = supplier.products.filter(
      (product: SupplierProduct) => product.stockQuantity < 10
    ).length

    // Count orders for this supplier's products - fixed to use orderItems
    const orders = await prisma.order.findMany({
      where: {
        orderItems: {
          some: {
            product: {
              supplierId: supplier.id
            }
          }
        }
      }
    })
    const totalOrders = orders.length

    const stats = {
      totalProducts,
      totalStock,
      lowStockProducts,
      totalOrders,
      walletBalance: supplier.walletBalance || 0
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching supplier stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
