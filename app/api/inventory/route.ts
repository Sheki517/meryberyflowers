import { NextRequest, NextResponse } from 'next/server'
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
        products: {
          include: {
            inventories: true
          }
        }
      }
    })

    return NextResponse.json(supplier?.products || [])
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to fetch inventory' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role !== 'SUPPLIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { productId, quantity, location } = await request.json()

    const inventory = await prisma.inventory.upsert({
      where: {
        productId_location: {
          productId,
          location
        }
      },
      update: { quantity },
      create: {
        productId,
        quantity,
        location
      }
    })

    // Update product stock
    const totalStock = await prisma.inventory.aggregate({
      where: { productId },
      _sum: { quantity: true }
    })

    await prisma.product.update({
      where: { id: productId },
      data: { stockQuantity: totalStock._sum.quantity || 0 }
    })

    return NextResponse.json(inventory)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to update inventory' }, { status: 500 })
  }
}