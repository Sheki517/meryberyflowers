# How to Check Your Database

## Method 1: Prisma Studio (Easiest - Visual Interface)

### Step 1: Open Prisma Studio

In your terminal, run:

```bash
npx prisma studio
```

This will open a web interface at: **http://localhost:5555**

### Step 2: View Tables

1. Click on **"Payment"** table to see all payments
2. Click on **"Order"** table to see all orders
3. Click on any record to see details

### Step 3: What to Look For

**Payment Table:**
- `id` - Payment ID
- `orderId` - Which order this payment is for
- `amount` - Payment amount
- `currency` - Currency (USD, KES, etc.)
- `method` - Payment method (MPESA, PAYPAL, etc.)
- `status` - Payment status (PENDING, COMPLETED, FAILED)
- `transactionId` - Flutterwave transaction reference
- `createdAt` - When payment was created

**Order Table:**
- `id` - Order ID
- `userId` - Which user made the order
- `totalAmount` - Total order amount
- `status` - Order status (PENDING, CONFIRMED, SHIPPED, etc.)
- `createdAt` - When order was created

### Step 4: Filter Payments

In Prisma Studio, you can:
- Filter by status (e.g., show only COMPLETED payments)
- Filter by method (e.g., show only MPESA payments)
- Sort by date (newest first)
- Search for specific transaction IDs

## Method 2: SQLite Command Line

### Step 1: Open SQLite

```bash
sqlite3 prisma/dev.db
```

### Step 2: View All Payments

```sql
SELECT * FROM Payment ORDER BY createdAt DESC LIMIT 10;
```

### Step 3: View Payments with Order Details

```sql
SELECT 
  p.id,
  p.amount,
  p.currency,
  p.method,
  p.status,
  p.transactionId,
  p.createdAt,
  o.id as orderId,
  o.totalAmount,
  o.status as orderStatus
FROM Payment p
JOIN "Order" o ON p.orderId = o.id
ORDER BY p.createdAt DESC
LIMIT 10;
```

### Step 4: Check Recent M-Pesa Payments

```sql
SELECT * FROM Payment 
WHERE method = 'MPESA' 
ORDER BY createdAt DESC 
LIMIT 10;
```

### Step 5: Check Completed Payments

```sql
SELECT * FROM Payment 
WHERE status = 'COMPLETED' 
ORDER BY createdAt DESC;
```

### Step 6: Check Orders with Payment Status

```sql
SELECT 
  o.id,
  o.totalAmount,
  o.status as orderStatus,
  o.createdAt,
  p.status as paymentStatus,
  p.method,
  p.transactionId
FROM "Order" o
LEFT JOIN Payment p ON o.id = p.orderId
ORDER BY o.createdAt DESC
LIMIT 10;
```

### Step 7: Exit SQLite

```sql
.quit
```

## Method 3: Create a Simple API Endpoint

I can create an API endpoint to view database records. Would you like me to add this?

## Method 4: Check Database File Location

Your database is at:
```
/Users/sheki/Desktop/myproject/prisma/dev.db
```

You can check if it exists:
```bash
ls -lh prisma/dev.db
```

## Quick Checks

### Check if Payments Table Has Data

```bash
sqlite3 prisma/dev.db "SELECT COUNT(*) FROM Payment;"
```

### Check if Orders Table Has Data

```bash
sqlite3 prisma/dev.db "SELECT COUNT(*) FROM \"Order\";"
```

### Check Recent M-Pesa Payments

```bash
sqlite3 prisma/dev.db "SELECT id, amount, status, transactionId, createdAt FROM Payment WHERE method = 'MPESA' ORDER BY createdAt DESC LIMIT 5;"
```

## What to Verify After a Payment

1. **Payment Record Created:**
   - Check `Payment` table has a new record
   - `status` should be `PENDING` initially
   - `transactionId` should have the Flutterwave reference

2. **After Webhook:**
   - `status` should change to `COMPLETED`
   - `transactionId` might be updated with `flw_ref`

3. **Order Status:**
   - `Order.status` should change from `PENDING` to `CONFIRMED`

## Troubleshooting

### "Database file not found"
- Make sure you're in the project directory
- Check if `prisma/dev.db` exists
- Run `npx prisma migrate dev` if needed

### "Table not found"
- Run `npx prisma generate` to generate Prisma client
- Run `npx prisma migrate dev` to run migrations

### "Permission denied"
- Check file permissions: `chmod 644 prisma/dev.db`
- Make sure you have read/write access

## Recommended: Use Prisma Studio

**Prisma Studio is the easiest way** - just run:
```bash
npx prisma studio
```

Then open http://localhost:5555 in your browser!
