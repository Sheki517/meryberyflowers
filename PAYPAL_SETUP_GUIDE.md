# PayPal Integration Setup Guide - Step by Step

This comprehensive guide will walk you through setting up PayPal payment integration for your application.

## Prerequisites

- A valid email address
- Access to email for verification
- Credit card or bank account (for production)
- Internet connection

---

## Step 1: Create PayPal Developer Account

### 1.1 Visit PayPal Developer Portal
- **Direct Link**: 👉 **[https://developer.paypal.com/](https://developer.paypal.com/)**
- Click on **"Sign Up"** or **"Log In"** if you already have an account

### 1.2 Create Your Account
- Click **"Sign Up"**
- Choose account type:
  - **Personal Account** (for testing)
  - **Business Account** (for production)
- Fill in your details:
  - **Email Address**
  - **Password** (create a strong password)
  - **Country/Region**
- Accept the terms and conditions
- Click **"Sign Up"**

### 1.3 Verify Your Email
- Check your email inbox
- Click the verification link sent by PayPal
- Your account will be activated

---

## Step 2: Log In to Developer Dashboard

### 2.1 Access the Dashboard
- **Direct Link**: 👉 **[https://developer.paypal.com/](https://developer.paypal.com/)**
- Click **"Log In"**
- Enter your email and password
- Click **"Log In"**

### 2.2 Navigate to Dashboard
- Once logged in, you'll see the PayPal Developer Dashboard
- Click on **"Dashboard"** in the top navigation
- This is where you'll create and manage your applications

---

## Step 3: Create a New App

### 3.1 Access My Apps & Credentials
- In the dashboard, look for **"My Apps & Credentials"** section
- Or click on **"Apps & Credentials"** in the left sidebar
- Click **"Create App"** button

### 3.2 Fill Application Details
- **App Name**: Enter a descriptive name (e.g., "Merybery Flowers Payment App")
- **Merchant**: Select your business account (or personal for testing)
- **Environment**: Select **"Sandbox"** for testing (you can create Production app later)

### 3.3 Select Features (Optional)
- You can select specific features, but for basic payments, default is fine
- Click **"Create App"**

### 3.4 App Created
- Your app will be created and you'll see it in the list
- Click on your app name to view details

---

## Step 4: Get Your App Credentials

### 4.1 Open Your App
- Click on your newly created app from the "My Apps & Credentials" list
- You'll see the app details page with your credentials

### 4.2 Find Your Credentials
You'll see your credentials displayed:

#### Client ID
- Located at the top, labeled **"Client ID"**
- This is your `PAYPAL_CLIENT_ID`
- **Click the copy icon** (📋) to copy it
- It looks like: `Aan59gMZSmWzjOiA0rw1GEykNCXMkqNYMueo1LYm7-P97kbN4MMksVdGNhMf6MZwNEpUPPhqopQ2tx69`
- **Copy this value immediately** - you'll need it for your `.env.local` file

#### Secret Key
- Located below Client ID, labeled **"Secret key 1"**
- The secret is visible by default (eye icon shows it's visible)
- **Click the copy icon** (📋) to copy it
- This is your `PAYPAL_CLIENT_SECRET`
- It looks like: `EF-A_wpyO6d7sfOI_f9NCGpmYx4aivdhiBMShEZZd9ScXD5JcgAqcDrQUMVrsuSZvSFKGn2090sUCKfS`
- **Copy this value immediately** - you'll need it for your `.env.local` file

⚠️ **Important**: 
- The Secret is visible by default - copy it right away
- You can regenerate it later if needed (using the "..." menu)
- Store these securely - never commit them to Git

---

## Step 5: Get Test Account Credentials (Sandbox)

### 5.1 Access Sandbox Accounts
- In the dashboard, go to **"Accounts"** in the left sidebar
- Or click **"Sandbox"** → **"Accounts"**

### 5.2 Use Default Test Accounts
PayPal provides default test accounts:
- **Business Account**: 
  - Email: `sb-...@business.example.com`
  - Password: (shown in dashboard)
- **Personal Account**:
  - Email: `sb-...@personal.example.com`
  - Password: (shown in dashboard)

### 5.3 Create Custom Test Accounts (Optional)
- Click **"Create Account"**
- Choose account type (Business or Personal)
- PayPal will generate test credentials

---

## Step 6: Configure Your Application

### 6.1 Update Environment Variables

Open your `.env.local` file and add the following:

```env
# PayPal Configuration (Sandbox)
PAYPAL_CLIENT_ID=your_client_id_here
PAYPAL_CLIENT_SECRET=your_client_secret_here
PAYPAL_ENV=sandbox

# For Production, use:
# PAYPAL_ENV=production
# (And use production Client ID and Secret)
```

### 6.2 Replace Placeholder Values

Replace the following with your actual values:
- `your_client_id_here` → Your Client ID from Step 4.2
- `your_client_secret_here` → Your Client Secret from Step 4.2

### 6.3 Example Configuration

```env
# Your actual credentials (example format)
PAYPAL_CLIENT_ID=Aan59gMZSmWzjOiA0rw1GEykNCXMkqNYMueo1LYm7-P97kbN4MMksVdGNhMf6MZwNEpUPPhqopQ2tx69
PAYPAL_CLIENT_SECRET=EF-A_wpyO6d7sfOI_f9NCGpmYx4aivdhiBMShEZZd9ScXD5JcgAqcDrQUMVrsuSZvSFKGn2090sUCKfS
PAYPAL_ENV=sandbox
```

**Note**: Replace with your actual credentials from Step 4.2

---

## Step 7: Set Up Return URLs

### 7.1 Get Your Application URL
- For local development: `http://localhost:3000`
- For production: Your actual domain (e.g., `https://yourdomain.com`)

### 7.2 Configure in Code
The return URLs are already configured in your payment API:
```typescript
returnUrl: `${process.env.NEXTAUTH_URL}/checkout/success?orderId=${orderId}`
cancelUrl: `${process.env.NEXTAUTH_URL}/checkout?error=cancelled`
```

### 7.3 Update NEXTAUTH_URL
Make sure your `.env.local` has:
```env
NEXTAUTH_URL=http://localhost:3000
```

For production:
```env
NEXTAUTH_URL=https://yourdomain.com
```

---

## Step 8: Complete Setup (Important!)

### 8.1 Generate NextAuth Secret
Before testing, you need a NextAuth secret:

**Option A: Using Terminal**
```bash
openssl rand -base64 32
```
Copy the output.

**Option B: Use Online Generator**
- Visit: https://generate-secret.vercel.app/32
- Copy the generated secret

### 8.2 Add NextAuth Secret to .env.local
1. Open `.env.local` file
2. Find: `NEXTAUTH_SECRET=your_nextauth_secret_here`
3. Replace with your generated secret
4. Save the file

### 8.3 Restart Development Server
**IMPORTANT**: Environment variables only load when server starts!

```bash
# Stop current server (Ctrl+C)
npm run dev
```

Wait for: `✓ Ready in X ms`

---

## Step 9: Test the Integration

### 9.1 Test Payment Flow
1. Open browser: `http://localhost:3000`
2. Go to **Products** page
3. Click **"Add to Cart"** on any product
4. Click **"Cart"** in navigation
5. Click **"Proceed to Checkout"**
6. Select **PayPal** payment method (click the PayPal card)
7. Click **"Pay"** button
8. You should be redirected to PayPal Sandbox
9. Log in with test account or continue as guest
10. Approve the payment
11. You'll be redirected back to success page

### 9.2 Test Scenarios
- **Successful Payment**: Complete the PayPal flow
- **Cancelled Payment**: Click cancel on PayPal page
- **Error Handling**: Check error messages if something fails

### 9.3 Verify It Works
✅ You should see:
- Redirect to PayPal login page
- Ability to approve payment
- Redirect back to success page
- Order confirmation displayed

---

## Step 10: Move to Production

### 9.1 Create Production App
1. In PayPal Developer Dashboard
2. Click **"Create App"**
3. Select **"Live"** environment
4. Fill in app details
5. Get production Client ID and Secret

### 9.2 Business Requirements
For production, you need:
- Verified business account
- Business verification documents
- Bank account linked
- Tax information

### 9.3 Update Environment Variables
```env
# Production PayPal Configuration
PAYPAL_CLIENT_ID=your_production_client_id
PAYPAL_CLIENT_SECRET=your_production_client_secret
PAYPAL_ENV=production
```

---

## Step 11: Security Best Practices

### 10.1 Never Commit Credentials
- ✅ Add `.env.local` to `.gitignore`
- ❌ Never commit credentials to Git
- ✅ Use environment variables only

### 10.2 Use Different Credentials
- Use Sandbox credentials for development
- Use Production credentials only in production
- Never mix them

### 10.3 Secure Your Secrets
- Store credentials securely
- Rotate secrets regularly
- Use secret management tools in production

---

## Troubleshooting

### Issue: "Invalid credentials"
**Solution**: 
- Double-check your Client ID and Secret
- Make sure there are no extra spaces
- Verify you're using the correct environment (Sandbox vs Production)
- Regenerate credentials if needed

### Issue: "Redirect not working"
**Solution**:
- Check your `NEXTAUTH_URL` is correct
- Verify return URLs in PayPal app settings
- For local testing, URLs must be accessible
- Check browser console for errors

### Issue: "Payment not completing"
**Solution**:
- Verify you're using test accounts in Sandbox
- Check PayPal sandbox status
- Verify callback endpoints are accessible
- Check server logs for errors

### Issue: "Access token expired"
**Solution**:
- The code automatically refreshes tokens
- If issues persist, check your Client ID/Secret
- Verify network connectivity

---

## Additional Resources

- **PayPal Developer Portal**: https://developer.paypal.com/
- **PayPal API Documentation**: https://developer.paypal.com/docs/api/overview/
- **PayPal Status Page**: https://www.paypal-status.com/
- **PayPal Support**: https://developer.paypal.com/support

---

## Quick Reference

### Sandbox Credentials Format
```env
PAYPAL_CLIENT_ID=<from_developer_dashboard>
PAYPAL_CLIENT_SECRET=<from_developer_dashboard>
PAYPAL_ENV=sandbox
```

### Production Credentials Format
```env
PAYPAL_CLIENT_ID=<production_client_id>
PAYPAL_CLIENT_SECRET=<production_client_secret>
PAYPAL_ENV=production
```

### Test Account Format
- **Business**: `sb-xxxxx@business.example.com`
- **Personal**: `sb-xxxxx@personal.example.com`
- **Password**: (shown in dashboard)

---

## Quick Checklist

After getting your credentials:
- [ ] Copy Client ID from PayPal dashboard
- [ ] Copy Secret Key from PayPal dashboard
- [ ] Add both to `.env.local` file
- [ ] Generate NextAuth secret
- [ ] Add NextAuth secret to `.env.local`
- [ ] Restart development server
- [ ] Test payment flow
- [ ] Verify redirect to PayPal works
- [ ] Test payment completion

## Next Steps

After completing this setup:
1. ✅ Test with Sandbox credentials
2. ✅ Verify payment flow works
3. ✅ Test callback handling
4. ✅ Apply for production access (if needed)
5. ✅ Deploy with production credentials

**For detailed next steps, see: [PAYPAL_NEXT_STEPS.md](./PAYPAL_NEXT_STEPS.md)**

---

## Payment Flow Overview

1. **User selects PayPal** → Checkout page
2. **System creates PayPal order** → `/api/payments`
3. **User redirected to PayPal** → PayPal approval page
4. **User approves payment** → PayPal processes
5. **PayPal redirects back** → `/checkout/success?token=...`
6. **System captures payment** → `/api/payments/paypal-capture`
7. **Order confirmed** → Success page shown

---

**Need Help?** Contact PayPal Developer Support or check the official documentation.
