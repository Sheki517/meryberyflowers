import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/app/lib/auth'
import { prisma } from '@/app/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { items, totalAmount, currency, guestEmail, guestName } = await request.json()

    let userId: string

    if (session) {
      // Authenticated user
      userId = session.user.id
    } else {
      // Guest checkout - create or find guest user
      const guestEmailToUse = guestEmail || `guest-${Date.now()}@example.com`
      const guestNameToUse = guestName || 'Guest Customer'
      
      let guestUser = await prisma.user.findUnique({
        where: { email: guestEmailToUse }
      })

      if (!guestUser) {
        // Create guest user (with dummy password - they won't log in)
        const hashedPassword = await bcrypt.hash('guest-' + Date.now(), 10)
        
        guestUser = await prisma.user.create({
          data: {
            email: guestEmailToUse,
            password: hashedPassword,
            name: guestNameToUse,
            role: 'CUSTOMER'
          }
        })
      }

      userId = guestUser.id
    }

    // Validate stock
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId }
      })
      if (!product || product.stockQuantity < item.quantity) {
        return NextResponse.json({ error: 'Insufficient stock' }, { status: 400 })
      }
    }

    const order = await prisma.order.create({
      data: {
        userId: userId,
        totalAmount,
        currency,
        orderItems: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            priceAtTime: item.price
          }))
        }
      },
      include: {
        orderItems: true
      }
    })

    // Update stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { decrement: item.quantity } }
      })
    }

    return NextResponse.json(order)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { searchParams } = new URL(request.url)
    const orderId = searchParams.get('id')

    if (orderId) {
      // Get single order - allow without auth for checkout success page
      const order = await prisma.order.findFirst({
        where: { 
          id: orderId,
          // If user is authenticated, ensure they own the order
          // If not authenticated, allow access (for guest checkout success page)
          ...(session ? { userId: session.user.id } : {})
        },
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          payments: true
        }
      })

      if (!order) {
        return NextResponse.json({ error: 'Order not found' }, { status: 404 })
      }

      return NextResponse.json(order)
    }

    // Get all orders - requires authentication
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        payments: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}