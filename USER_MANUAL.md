# Merybery Flowers - User Manual & Testing Guide

## Table of Contents
1. [Login Credentials](#login-credentials)
2. [Getting Started](#getting-started)
3. [Buyer/Customer Guide](#buyercustomer-guide)
4. [Supplier Guide](#supplier-guide)
5. [Admin Guide](#admin-guide)
6. [Testing Scenarios](#testing-scenarios)
7. [Payment Testing](#payment-testing)

---

## Login Credentials

### Admin Account
- **Email:** `admin@example.com`
- **Password:** `password123`
- **Access:** Full admin dashboard, user management, supplier management, withdrawal approvals

### Supplier Accounts
- **Email:** `kenyaflowers@example.com`
- **Password:** `password123`
- **Company:** Kenya Premium Flowers

- **Email:** `tulipfarms@example.com`
- **Password:** `password123`
- **Company:** Dutch Tulip Farms

- **Email:** `thaiorchids@example.com`
- **Password:** `password123`
- **Company:** Thai Orchid Gardens

- **Email:** `colombianroses@example.com`
- **Password:** `password123`
- **Company:** Colombian Rose Exports

### Customer Account
- **Email:** `customer@example.com`
- **Password:** `password123`
- **Access:** Browse products, make purchases, view orders

---

## Getting Started

### First Visit (Unauthenticated Users)

1. **Visit the Homepage**
   - Navigate to `https://meryberyflowers.vercel.app` (or `http://localhost:3000` for local)
   - You'll see a welcome page with:
     - Welcome message and description
     - Quick features preview
     - "Get Started" button

2. **Role Selection**
   - Click "Get Started" button
   - A modal will appear with three role options:
     - **Buyer** - Browse and purchase flowers
     - **Supplier** - Sell flowers and manage inventory
     - **Admin** - Manage platform, suppliers, and orders

3. **Choose Your Path**
   - **Buyer:** Click "Continue as Guest" or "Login / Sign Up"
   - **Supplier:** Click "Login" or "Sign Up"
   - **Admin:** Click "Login Required"

---

## Buyer/Customer Guide

### Browsing as Guest

1. **Access Products**
   - Click "Continue as Guest" from role selection
   - You'll be redirected to `/products`
   - Browse all available flowers

2. **Search & Filter**
   - Use the search bar to find specific flowers
   - Filter by category (Roses, Tulips, etc.)
   - Sort by Name, Price (Low to High), or Price (High to Low)

3. **View Product Details**
   - Click on any product card
   - See product description, supplier info, origin country, stock status

4. **Add to Cart**
   - Click "Add to Cart" button on any in-stock product
   - Product will be added to your cart
   - Cart icon in navigation shows item count

5. **Checkout**
   - Click "Cart" in navigation
   - Review items and quantities
   - Click "Proceed to Checkout"
   - Fill in guest information (Name, Email)
   - Choose payment method (PayPal or M-Pesa)
   - Complete payment

### Logged-In Customer

1. **Login**
   - Click "Login / Sign Up" from role selection or navigation
   - Enter email: `customer@example.com`
   - Enter password: `password123`
   - Click "Sign In"

2. **Features Available**
   - Browse products with search and filters
   - Add products to cart
   - View order history
   - Track order status
   - Save payment preferences

3. **Placing an Order**
   - Add products to cart
   - Go to cart and review
   - Click "Proceed to Checkout"
   - Select payment method
   - Complete payment
   - View order confirmation

---

## Supplier Guide

### New Supplier Registration

1. **Sign Up**
   - From role selection, click "Sign Up" under Supplier
   - Or go to `/register` and select "Supplier" role
   - Choose Google OAuth or email registration

2. **Complete Supplier Profile**
   - After registration, you'll be redirected to `/supplier/onboard`
   - Fill in required information:
     - Company Name
     - Contact Email
     - Phone Number (optional)
     - Business Address
     - Country
   - Click "Complete Profile"

3. **Access Dashboard**
   - After onboarding, you'll be redirected to `/supplier/dashboard`
   - View your stats, wallet balance, and products

### Supplier Dashboard Features

1. **Dashboard Overview**
   - Total Products
   - Total Stock
   - Low Stock Alerts
   - Total Orders
   - Wallet Balance

2. **Product Management**
   - **View Products:** Click "Products" in navigation or dashboard
   - **Add Product:** Click "Add Product" button
     - Fill in: Name, Description, Price, Currency, Category, Stock Quantity, Origin Country
   - **Edit Product:** Click edit icon on any product
   - **Delete Product:** Click delete icon (with confirmation)

3. **Inventory Management**
   - Click "Inventory" in navigation
   - View all products with stock levels
   - Update stock quantities
   - Monitor low stock alerts

4. **Wallet & Withdrawals**
   - **View Balance:** Check wallet balance on dashboard
   - **Request Withdrawal:**
     - Click "Request Withdrawal" button
     - Enter amount (must be ≤ wallet balance)
     - Add optional notes
     - Submit request
   - **View Withdrawal History:**
     - See all withdrawal requests
     - Check status (Pending, Approved, Rejected, Paid)

5. **Order Management**
   - View orders from customers
   - See order details and status
   - Update order status when shipped

### Supplier Login

1. **Login Process**
   - Go to `/login`
   - Enter supplier email (e.g., `kenyaflowers@example.com`)
   - Enter password: `password123`
   - Click "Sign In"
   - You'll be redirected to `/supplier/dashboard`

---

## Admin Guide

### Admin Login

1. **Access Admin Dashboard**
   - Go to `/login`
   - Enter email: `admin@example.com`
   - Enter password: `password123`
   - Click "Sign In"
   - You'll be automatically redirected to `/admin/dashboard`

### Admin Dashboard Overview

The admin dashboard shows:
- Total Users
- Total Suppliers
- Total Products
- Total Orders
- Total Revenue
- Admin Commission (20% of all payments)
- Pending Orders

### Admin Features

#### 1. User Management (`/admin/users`)

**View All Users**
- See list of all registered users
- Filter by role (Customer, Supplier, Admin)
- Search by name or email

**Edit User**
- Click edit icon on any user
- Change user role
- Update user information
- Deactivate/activate accounts

**Delete User**
- Click delete icon
- Confirm deletion
- User and associated data will be removed

#### 2. Product Management (`/admin/products`)

**View All Products**
- See all products from all suppliers
- Filter by supplier
- Search by product name

**Edit Product**
- Click edit icon
- Update product details
- Change pricing
- Modify stock levels

**Delete Product**
- Click delete icon
- Confirm deletion
- Product will be removed from platform

#### 3. Supplier Management (`/admin/suppliers`)

**View All Suppliers**
- See list of all suppliers
- View supplier details
- Check supplier wallet balances

**Add Money to Supplier Wallet**
- Click "Add Money" button on supplier card
- Enter amount
- Add description (optional)
- Click "Add Money"
- Supplier wallet balance will be updated

**View Supplier Products**
- Click on supplier to see their products
- View product details and stock levels

#### 4. Order Management (`/admin/orders`)

**View All Orders**
- See all orders from all customers
- Filter by status (Pending, Confirmed, Shipped, Delivered, Cancelled)
- Search by order ID or customer

**Update Order Status**
- Click on order
- Change status dropdown
- Order status updates immediately

**View Order Details**
- See order items
- View customer information
- Check payment status
- See order total and commission

#### 5. Payment Management (`/admin/payments`)

**View All Payments**
- See all payment transactions
- Filter by payment method (PayPal, M-Pesa)
- Filter by status (Pending, Completed, Failed)
- View payment amounts and commissions

**Payment Details**
- See transaction IDs
- View payment method used
- Check commission amount (20%)
- View payment timestamps

#### 6. Withdrawal Requests (`/admin/withdrawals`)

**View Pending Requests**
- See all withdrawal requests from suppliers
- View request amount and notes
- Check supplier information

**Approve/Reject Withdrawals**
- Click "Approve" to approve withdrawal
- Click "Reject" to reject withdrawal
- Add notes (optional)
- Supplier will be notified of status change
- Approved withdrawals reduce supplier wallet balance

**Mark as Paid**
- After processing payment externally
- Click "Mark as Paid"
- Withdrawal status updates to "Paid"

#### 7. Analytics (`/admin/analytics`)

**View Platform Statistics**
- Revenue trends
- Order statistics
- User growth
- Product performance
- Supplier performance

---

## Testing Scenarios

### Scenario 1: Guest Buyer Flow

1. Visit homepage
2. Click "Get Started"
3. Select "Buyer" → "Continue as Guest"
4. Browse products
5. Search for "Rose"
6. Filter by category "Roses"
7. Add product to cart
8. Go to cart
9. Proceed to checkout
10. Fill guest information
11. Select payment method (PayPal or M-Pesa)
12. Complete payment
13. View order confirmation

### Scenario 2: Customer Registration & Purchase

1. Visit homepage
2. Click "Get Started"
3. Select "Buyer" → "Login / Sign Up"
4. Click "Create an account"
5. Fill registration form:
   - Name: Test Customer
   - Email: testcustomer@example.com
   - Password: password123
   - Role: Buyer
6. Click "Create Account"
7. Login with new credentials
8. Browse and add products to cart
9. Complete checkout
10. View orders in "Orders" page

### Scenario 3: Supplier Registration & Product Management

1. Visit homepage
2. Click "Get Started"
3. Select "Supplier" → "Sign Up"
4. Fill registration form:
   - Name: Test Supplier
   - Email: testsupplier@example.com
   - Password: password123
   - Role: Supplier
5. Complete supplier onboarding:
   - Company Name: Test Flower Co.
   - Contact Email: contact@testflower.com
   - Address: 123 Test St
   - Country: Kenya
6. Access supplier dashboard
7. Click "Add Product"
8. Fill product form:
   - Name: Test Roses
   - Description: Beautiful red roses
   - Price: 25.99
   - Currency: USD
   - Category: Roses
   - Stock: 100
   - Origin: Kenya
9. Save product
10. View product in product list
11. Edit product details
12. Check inventory

### Scenario 4: Supplier Withdrawal Request

1. Login as supplier (`kenyaflowers@example.com` / `password123`)
2. Go to supplier dashboard
3. Check wallet balance (should be 0 initially)
4. Admin adds money to wallet (see Admin Scenario 5)
5. Click "Request Withdrawal"
6. Enter amount (e.g., 50.00)
7. Add notes: "Payment for recent orders"
8. Submit request
9. View request in withdrawal history
10. Wait for admin approval
11. Check updated wallet balance after approval

### Scenario 5: Admin Adds Money to Supplier Wallet

1. Login as admin (`admin@example.com` / `password123`)
2. Go to `/admin/suppliers`
3. Find supplier (e.g., Kenya Premium Flowers)
4. Click "Add Money" button
5. Enter amount: 100.00
6. Add description: "Payment for orders"
7. Click "Add Money"
8. Verify supplier wallet balance updated
9. Supplier can now request withdrawal

### Scenario 6: Admin Approves Withdrawal

1. Login as admin
2. Go to `/admin/withdrawals`
3. View pending withdrawal requests
4. Click "Approve" on a request
5. Add optional notes
6. Confirm approval
7. Verify withdrawal status changed to "Approved"
8. Verify supplier wallet balance reduced
9. Supplier can see updated status in their dashboard

### Scenario 7: Admin Manages Orders

1. Login as admin
2. Go to `/admin/orders`
3. View all orders
4. Filter by status "Pending"
5. Click on an order
6. Change status to "Confirmed"
7. Update status to "Shipped"
8. Finally update to "Delivered"
9. Verify order status updates

### Scenario 8: Payment Testing

#### PayPal Payment (Sandbox)

1. Add products to cart
2. Proceed to checkout
3. Select "PayPal" as payment method
4. Click "Pay with PayPal"
5. You'll be redirected to PayPal sandbox
6. Use PayPal sandbox test account:
   - Email: (from PayPal Developer Dashboard)
   - Password: (from PayPal Developer Dashboard)
7. Complete payment
8. Return to success page
9. Verify order created
10. Check payment in admin payments page

#### M-Pesa Payment (Flutterwave Test Mode)

1. Add products to cart
2. Proceed to checkout
3. Select "M-Pesa" as payment method
4. Enter phone number: `254712345678` (test format)
5. Click "Pay with M-Pesa"
6. Payment request sent (in test mode, no actual charge)
7. Verify order created
8. Check payment status in admin payments page

**Note:** In test mode, payments are simulated. No actual money is transferred.

---

## Payment Testing Details

### PayPal Sandbox Testing

1. **Test Accounts:**
   - Use PayPal Developer Dashboard test accounts
   - Personal account for buyer
   - Business account for merchant

2. **Test Cards:**
   - Use PayPal's test card numbers from developer dashboard
   - Cards will be accepted in sandbox mode

3. **Testing Flow:**
   - Complete checkout with PayPal
   - Redirected to PayPal sandbox
   - Login with test account
   - Approve payment
   - Return to success page

### M-Pesa Testing (Flutterwave)

1. **Test Mode:**
   - Currently in sandbox/test mode
   - No actual M-Pesa charges

2. **Phone Number Format:**
   - Use format: `254712345678` (Kenya)
   - Or: `254722478371` (test number)

3. **Testing Flow:**
   - Select M-Pesa payment
   - Enter test phone number
   - Submit payment
   - Payment request sent (simulated)
   - Order created

4. **Webhook Testing:**
   - In production, Flutterwave sends webhooks
   - Webhook URL must be configured in Flutterwave dashboard
   - Use ngrok for local testing

---

## Common Issues & Troubleshooting

### Issue: Can't Login
- **Solution:** Verify email and password are correct
- Check if account exists in database
- Try resetting password (if feature available)

### Issue: Products Not Showing
- **Solution:** Check if database is seeded
- Verify API endpoint `/api/products` is working
- Check browser console for errors

### Issue: Payment Not Processing
- **Solution:** Verify payment gateway credentials in `.env.local`
- Check if in test/sandbox mode
- Review payment API logs

### Issue: Withdrawal Not Appearing
- **Solution:** Verify withdrawal request was submitted
- Check admin withdrawals page
- Ensure wallet has sufficient balance

### Issue: Role Selection Not Working
- **Solution:** Clear browser cache
- Check session storage
- Verify role assignment API is working

---

## API Endpoints Reference

### Public Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/[id]` - Get single product
- `POST /api/orders` - Create order
- `POST /api/payments` - Process payment

### Supplier Endpoints (Requires SUPPLIER role)
- `GET /api/supplier/stats` - Get supplier statistics
- `GET /api/supplier/products` - Get supplier products
- `POST /api/supplier/products` - Create product
- `GET /api/supplier/withdrawals` - Get withdrawal requests
- `POST /api/supplier/withdrawals` - Request withdrawal

### Admin Endpoints (Requires ADMIN role)
- `GET /api/admin/stats` - Get admin statistics
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/[id]` - Update user
- `GET /api/admin/suppliers` - Get all suppliers
- `POST /api/admin/suppliers/[id]/wallet` - Add money to supplier wallet
- `GET /api/admin/withdrawals` - Get all withdrawals
- `PUT /api/admin/withdrawals/[id]` - Approve/reject withdrawal

---

## Environment Variables

Required environment variables (see `.env.local`):

```
# Database
DATABASE_URL=postgresql://...

# NextAuth
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://meryberyflowers.vercel.app

# Google OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# PayPal
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_ENV=sandbox

# Flutterwave
FLUTTERWAVE_PUBLIC_KEY=...
FLUTTERWAVE_SECRET_KEY=...
FLUTTERWAVE_ENCRYPTION_KEY=...
FLUTTERWAVE_SECRET_HASH=...
FLUTTERWAVE_ENV=sandbox
```

---

## Support & Contact

For issues or questions:
- Check the console logs for errors
- Review API responses in browser Network tab
- Verify environment variables are set correctly
- Check database connection and migrations

---

## Version Information

- **Next.js:** 16.1.4
- **Prisma:** 6.19.2
- **NextAuth:** 4.24.13
- **Payment Gateways:** PayPal, Flutterwave (M-Pesa)

---

**Last Updated:** January 2026
