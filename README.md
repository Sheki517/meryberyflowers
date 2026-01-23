# Merybery Flowers - E-Commerce Platform

A full-stack e-commerce platform for global flower import/export, built with Next.js, React, Node.js, PostgreSQL, and integrated payment gateways.

## Features

- **User Authentication**: Secure login and registration for customers, suppliers, and admins using NextAuth.js.
- **Product Management**: Browse, search, and manage flower products with supplier information and origin countries.
- **Order Processing**: Place orders, track status, and manage order history.
- **Payment Integration**: Multi-currency payments via PayPal REST API, M-Pesa Daraja API, and Stripe (debit-card gateway).
- **Inventory Tracking**: Real-time inventory management with location-based stock.
- **Supplier Tools**: Onboarding and order management for suppliers.
- **Admin Dashboard**: Manage users, products, orders, and payments.
- **Performance Optimized**: Reduced query times with normalized PostgreSQL schema and front-end optimizations.

## Technologies Used

- **Frontend**: React, Next.js (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL (production) / SQLite (development), Prisma ORM
- **Authentication**: NextAuth.js
- **Payments**: PayPal REST SDK, Stripe, M-Pesa API
- **Deployment**: Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- PostgreSQL (for production) or SQLite (for development)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/sheki517/meryberyflowers.git
   cd meryberyflowers
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   - For development (SQLite):
     ```bash
     npx prisma migrate dev --name init
     npx prisma generate
     ```
   - For production (PostgreSQL), update `DATABASE_URL` in `.env` and run migrations.

4. Configure environment variables:
   Create a `.env` file with:
   ```
   DATABASE_URL="file:./dev.db"  # or your PostgreSQL URL
   NEXTAUTH_SECRET="your-secret"
   NEXTAUTH_URL="http://localhost:3000"
   STRIPE_SECRET_KEY="your-stripe-key"
   PAYPAL_CLIENT_ID="your-paypal-client-id"
   PAYPAL_CLIENT_SECRET="your-paypal-client-secret"
   MPESA_ACCESS_TOKEN="your-mpesa-token"
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The platform uses a normalized PostgreSQL schema with tables for:
- Users (customers, suppliers, admins)
- Suppliers (company details)
- Products (flowers with pricing, stock, origin)
- Inventory (stock levels by location)
- Orders and OrderItems
- Payments (multi-method support)

## API Endpoints

- `/api/auth` - Authentication
- `/api/products` - Product CRUD
- `/api/orders` - Order management
- `/api/payments` - Payment processing
- `/api/inventory` - Inventory tracking

## Deployment

Deploy to Vercel:
1. Push code to GitHub.
2. Connect repository to Vercel.
3. Set environment variables in Vercel dashboard.
4. Deploy.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Commit changes.
4. Push and create a PR.

## License

MIT License
