import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import bcrypt from 'bcryptjs'

// ONE-TIME SEED ENDPOINT - DELETE THIS FILE AFTER USE!
// Access: GET or POST /api/admin/seed?secret=YOUR_SECRET
// Add SEED_SECRET to Vercel environment variables

async function handleSeed(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const secret = searchParams.get('secret')
    
    // Check secret token - this endpoint bypasses authentication
    if (!process.env.SEED_SECRET) {
      return NextResponse.json(
        { 
          error: 'SEED_SECRET not configured',
          message: 'Please add SEED_SECRET to your Vercel environment variables'
        },
        { status: 500 }
      )
    }
    
    if (!secret || secret !== process.env.SEED_SECRET) {
      return NextResponse.json(
        { 
          error: 'Unauthorized',
          message: 'Invalid or missing secret parameter',
          hint: 'Add ?secret=YOUR_SEED_SECRET to the URL. Make sure SEED_SECRET is set in Vercel environment variables.'
        },
        { status: 401 }
      )
    }

    console.log('🌱 Starting database seed...')

    // Clear existing data
    try {
      await prisma.payment.deleteMany()
      await prisma.orderItem.deleteMany()
      await prisma.order.deleteMany()
      await prisma.inventory.deleteMany()
      await prisma.product.deleteMany()
      await prisma.withdrawalRequest.deleteMany()
      await prisma.walletTransaction.deleteMany()
      await prisma.supplier.deleteMany()
      await prisma.user.deleteMany()
    } catch (error) {
      console.log('Note: Some tables may not exist yet, continuing...')
    }

    const hashedPassword = await bcrypt.hash('password123', 10)

    // Create suppliers
    const supplier1 = await prisma.supplier.create({
      data: {
        user: {
          create: {
            email: 'kenyaflowers@example.com',
            password: hashedPassword,
            name: 'John Kamau',
            role: 'SUPPLIER'
          }
        },
        companyName: 'Kenya Premium Flowers',
        contactEmail: 'contact@kenyaflowers.com',
        phone: '+254 712 345 678',
        address: '123 Flower Street, Nairobi',
        country: 'Kenya'
      }
    })

    const supplier2 = await prisma.supplier.create({
      data: {
        user: {
          create: {
            email: 'tulipfarms@example.com',
            password: hashedPassword,
            name: 'Hans Van Der Berg',
            role: 'SUPPLIER'
          }
        },
        companyName: 'Dutch Tulip Farms',
        contactEmail: 'info@tulipfarms.nl',
        phone: '+31 20 123 4567',
        address: '456 Tulip Avenue, Amsterdam',
        country: 'Netherlands'
      }
    })

    const supplier3 = await prisma.supplier.create({
      data: {
        user: {
          create: {
            email: 'thaiorchids@example.com',
            password: hashedPassword,
            name: 'Somsak Chai',
            role: 'SUPPLIER'
          }
        },
        companyName: 'Thai Orchid Gardens',
        contactEmail: 'sales@thaiorchids.com',
        phone: '+66 2 123 4567',
        address: '789 Orchid Road, Bangkok',
        country: 'Thailand'
      }
    })

    const supplier4 = await prisma.supplier.create({
      data: {
        user: {
          create: {
            email: 'colombianroses@example.com',
            password: hashedPassword,
            name: 'Carlos Rodriguez',
            role: 'SUPPLIER'
          }
        },
        companyName: 'Colombian Rose Exports',
        contactEmail: 'export@colombianroses.co',
        phone: '+57 1 234 5678',
        address: '321 Rose Boulevard, Bogotá',
        country: 'Colombia'
      }
    })

    // Create products
    const products = [
      {
        name: 'Premium Red Rose Bouquet',
        description: 'Stunning long-stemmed red roses, perfect for romantic occasions. Freshly cut and carefully arranged.',
        price: 34.99,
        currency: 'USD',
        category: 'Roses',
        stockQuantity: 150,
        supplierId: supplier1.id,
        originCountry: 'Kenya',
        imageUrl: '🌹'
      },
      {
        name: 'Mixed Rose Collection',
        description: 'Beautiful assortment of pink, yellow, and white roses in an elegant arrangement.',
        price: 42.99,
        currency: 'USD',
        category: 'Roses',
        stockQuantity: 80,
        supplierId: supplier1.id,
        originCountry: 'Kenya',
        imageUrl: '🌹'
      },
      {
        name: 'Classic Red Tulips',
        description: 'Vibrant red tulips that bring spring to your home. Premium quality from Dutch farms.',
        price: 24.99,
        currency: 'USD',
        category: 'Tulips',
        stockQuantity: 200,
        supplierId: supplier2.id,
        originCountry: 'Netherlands',
        imageUrl: '🌷'
      },
      {
        name: 'Rainbow Tulip Mix',
        description: 'Colorful mix of yellow, pink, purple, and white tulips creating a stunning display.',
        price: 29.99,
        currency: 'USD',
        category: 'Tulips',
        stockQuantity: 120,
        supplierId: supplier2.id,
        originCountry: 'Netherlands',
        imageUrl: '🌷'
      },
      {
        name: 'White Phalaenopsis Orchid',
        description: 'Elegant white orchid plant, perfect for home or office. Long-lasting blooms.',
        price: 49.99,
        currency: 'USD',
        category: 'Orchids',
        stockQuantity: 45,
        supplierId: supplier3.id,
        originCountry: 'Thailand',
        imageUrl: '🌺'
      },
      {
        name: 'Purple Dendrobium Orchid',
        description: 'Exotic purple orchid with multiple blooms. A true statement piece.',
        price: 54.99,
        currency: 'USD',
        category: 'Orchids',
        stockQuantity: 30,
        supplierId: supplier3.id,
        originCountry: 'Thailand',
        imageUrl: '🌺'
      },
      {
        name: 'Premium Colombian Roses',
        description: 'Extra-large red roses from the highlands of Colombia. Known for their size and longevity.',
        price: 39.99,
        currency: 'USD',
        category: 'Roses',
        stockQuantity: 100,
        supplierId: supplier4.id,
        originCountry: 'Colombia',
        imageUrl: '🌹'
      },
      {
        name: 'Pink Peony Bouquet',
        description: 'Luxurious pink peonies with lush, full blooms. A favorite for weddings.',
        price: 64.99,
        currency: 'USD',
        category: 'Peonies',
        stockQuantity: 60,
        supplierId: supplier2.id,
        originCountry: 'Netherlands',
        imageUrl: '🌸'
      },
      {
        name: 'Sunflower Bouquet',
        description: 'Bright and cheerful sunflowers that bring sunshine to any room.',
        price: 27.99,
        currency: 'USD',
        category: 'Sunflowers',
        stockQuantity: 90,
        supplierId: supplier1.id,
        originCountry: 'Kenya',
        imageUrl: '🌻'
      },
      {
        name: 'Lily Collection',
        description: 'Elegant white and pink lilies with a delightful fragrance.',
        price: 36.99,
        currency: 'USD',
        category: 'Lilies',
        stockQuantity: 75,
        supplierId: supplier2.id,
        originCountry: 'Netherlands',
        imageUrl: '🌷'
      },
      {
        name: 'Carnation Mix',
        description: 'Colorful carnations in various shades. Long-lasting and affordable.',
        price: 19.99,
        currency: 'USD',
        category: 'Carnations',
        stockQuantity: 180,
        supplierId: supplier1.id,
        originCountry: 'Kenya',
        imageUrl: '🌺'
      },
      {
        name: 'Baby\'s Breath Bundle',
        description: 'Delicate white baby\'s breath, perfect for arrangements and bouquets.',
        price: 14.99,
        currency: 'USD',
        category: 'Filler Flowers',
        stockQuantity: 250,
        supplierId: supplier2.id,
        originCountry: 'Netherlands',
        imageUrl: '🌼'
      }
    ]

    for (const product of products) {
      await prisma.product.create({ data: product })
    }

    // Create a customer
    const customer = await prisma.user.create({
      data: {
        email: 'customer@example.com',
        password: hashedPassword,
        name: 'Jane Doe',
        role: 'CUSTOMER'
      }
    })

    // Create some orders
    const productsList = await prisma.product.findMany()
    
    if (productsList.length >= 3) {
      await prisma.order.create({
        data: {
          userId: customer.id,
          totalAmount: 89.97,
          currency: 'USD',
          status: 'CONFIRMED',
          orderItems: {
            create: [
              {
                productId: productsList[0].id,
                quantity: 2,
                priceAtTime: productsList[0].price
              },
              {
                productId: productsList[2].id,
                quantity: 1,
                priceAtTime: productsList[2].price
              }
            ]
          },
          payments: {
            create: {
              amount: 89.97,
              currency: 'USD',
              method: 'STRIPE',
              status: 'COMPLETED',
              transactionId: 'txn_' + Math.random().toString(36).substr(2, 9),
              adminCommission: 17.99
            }
          }
        }
      })

      await prisma.order.create({
        data: {
          userId: customer.id,
          totalAmount: 49.99,
          currency: 'USD',
          status: 'PENDING',
          orderItems: {
            create: [
              {
                productId: productsList[4].id,
                quantity: 1,
                priceAtTime: productsList[4].price
              }
            ]
          }
        }
      })

      // Create inventory entries
      for (const product of productsList.slice(0, 5)) {
        await prisma.inventory.create({
          data: {
            productId: product.id,
            quantity: product.stockQuantity,
            location: 'Main Warehouse'
          }
        })
      }
    }

    // Create admin user
    await prisma.user.create({
      data: {
        email: 'admin@example.com',
        password: hashedPassword,
        name: 'Admin User',
        role: 'ADMIN'
      }
    })

    const counts = {
      users: await prisma.user.count(),
      suppliers: await prisma.supplier.count(),
      products: await prisma.product.count(),
      orders: await prisma.order.count()
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully!',
      counts,
      testAccounts: {
        customer: 'customer@example.com / password123',
        supplier: 'kenyaflowers@example.com / password123',
        admin: 'admin@example.com / password123'
      },
      warning: '⚠️ DELETE THIS ENDPOINT FILE AFTER USE FOR SECURITY!'
    })
  } catch (error: any) {
    console.error('❌ Error seeding database:', error)
    return NextResponse.json(
      {
        error: 'Seeding failed',
        message: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}

// Support both GET (for browser) and POST (for curl/API calls)
export async function GET(request: Request) {
  return handleSeed(request)
}

export async function POST(request: Request) {
  return handleSeed(request)
}
