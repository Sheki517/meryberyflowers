import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const [totalUsers, totalSuppliers, totalProducts, orders, payments] = await Promise.all([
      prisma.user.count(),
      prisma.supplier.count(),
      prisma.product.count(),
      prisma.order.findMany({
        include: {
          orderItems: {
            include: {
              product: true
            }
          }
        }
      }),
      prisma.payment.findMany({
        where: {
          status: 'COMPLETED'
        }
      })
    ])

    const totalOrders = orders.length
    type OrderWithItems = (typeof orders)[number]
    type PaymentRecord = (typeof payments)[number]
    const pendingOrders = orders.filter((order: OrderWithItems) => order.status === 'PENDING').length
    const totalRevenue = payments.reduce(
      (sum: number, payment: PaymentRecord) => sum + payment.amount,
      0
    )
    const totalCommission = payments.reduce(
      (sum: number, payment: PaymentRecord) => sum + (payment.adminCommission || 0),
      0
    )

    return NextResponse.json({
      totalUsers,
      totalSuppliers,
      totalProducts,
      totalOrders,
      totalRevenue,
      totalCommission,
      pendingOrders
    })
  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
