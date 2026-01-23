# M-Pesa Daraja API Setup Guide - Step by Step

This comprehensive guide will walk you through setting up M-Pesa Daraja API integration for your application.

## Prerequisites

- A valid Safaricom phone number
- Access to email associated with your Safaricom account
- Business registration documents (for production)
- Internet connection

---

## Step 1: Register on Safaricom Developer Portal

### 1.1 Visit the Developer Portal
- Go to: **https://developer.safaricom.co.ke/**
- Click on **"Get Started"** or **"Sign Up"**

### 1.2 Create Your Account
- Click **"Create Account"**
- Fill in your details:
  - **First Name**
  - **Last Name**
  - **Email Address** (use a valid email you can access)
  - **Phone Number** (your Safaricom number)
  - **Password** (create a strong password)
- Accept the terms and conditions
- Click **"Create Account"**

### 1.3 Verify Your Email
- Check your email inbox
- Click the verification link sent by Safaricom
- Your account will be activated

---

## Step 2: Log In to Developer Portal

### 2.1 Access the Dashboard
- Go to: **https://developer.safaricom.co.ke/**
- Click **"Log In"**
- Enter your email and password
- Click **"Sign In"**

### 2.2 Navigate to My Apps
- Once logged in, you'll see the dashboard
- Click on **"My Apps"** in the navigation menu
- This is where you'll create and manage your applications

---

## Step 3: Create a New App

### 3.1 Create Application
- Click the **"Create App"** button
- You'll see a form to fill in

### 3.2 Fill Application Details
- **App Name**: Enter a descriptive name (e.g., "Merybery Flowers Payment App")
- **App Description**: Describe what your app does
- **Environment**: Select **"Sandbox"** for testing (you can switch to Production later)

### 3.3 Select APIs
You need to enable the following APIs:
- ✅ **M-Pesa Express (STK Push)** - This is the main API for payments
- ✅ **Transaction Status Query API** - To check payment status
- ✅ **Account Balance API** (optional, for checking balance)

### 3.4 Submit Application
- Review your details
- Click **"Create App"**
- Your app will be created and you'll see it in the "My Apps" list

---

## Step 4: Get Your App Credentials

### 4.1 Open Your App
- Click on your newly created app from the "My Apps" list
- You'll see the app details page

### 4.2 Find Your Credentials
You'll see the following information:

#### Consumer Key
- Located in the **"App Key"** section
- This is your `MPESA_CONSUMER_KEY`
- **Copy this value** - you'll need it later

#### Consumer Secret
- Located next to the Consumer Key
- Click **"Show"** to reveal it
- This is your `MPESA_CONSUMER_SECRET`
- **Copy this value** - you'll need it later

#### Shortcode
- For **Sandbox**: Use `174379` (this is the test shortcode)
- For **Production**: You'll get your own business shortcode from Safaricom

#### Passkey
- For **Sandbox**: You'll find this in the app details
- It's usually a long string provided by Safaricom
- For **Production**: You'll receive this after business registration

---

## Step 5: Get Test Credentials (Sandbox Only)

### 5.1 Test Phone Numbers
For testing in Sandbox, you can use:
- **Test Phone**: `254708374149`
- This is a test number provided by Safaricom

### 5.2 Test Shortcode
- **Shortcode**: `174379`
- This is the default test shortcode

### 5.3 Test Passkey
- Check your app details page for the Sandbox passkey
- It's usually displayed in the app information section

---

## Step 6: Configure Your Application

### 6.1 Update Environment Variables

Open your `.env.local` file and add the following:

```env
# M-Pesa Daraja API Configuration (Sandbox)
MPESA_CONSUMER_KEY=your_consumer_key_here
MPESA_CONSUMER_SECRET=your_consumer_secret_here
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your_passkey_here

# For Production, use:
# MPESA_SHORTCODE=your_business_shortcode
# MPESA_PASSKEY=your_production_passkey
```

### 6.2 Replace Placeholder Values

Replace the following with your actual values:
- `your_consumer_key_here` → Your Consumer Key from Step 4.2
- `your_consumer_secret_here` → Your Consumer Secret from Step 4.2
- `your_passkey_here` → Your Passkey from Step 4.2

### 6.3 Example Configuration

```env
MPESA_CONSUMER_KEY=abc123xyz789consumerkey
MPESA_CONSUMER_SECRET=def456uvw012consumersecret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
```

---

## Step 7: Set Up Callback URL

### 7.1 Get Your Application URL
- For local development: `http://localhost:3000`
- For production: Your actual domain (e.g., `https://yourdomain.com`)

### 7.2 Configure Callback in Code
The callback URL is already configured in the payment API:
```typescript
CallBackURL: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/payments/mpesa-callback`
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

## Step 8: Test the Integration

### 8.1 Start Your Development Server
```bash
npm run dev
```

### 8.2 Test Payment Flow
1. Add items to cart
2. Go to checkout
3. Select **M-Pesa** as payment method
4. Enter test phone number: `254708374149`
5. Click "Pay"
6. You should receive a prompt on the test phone (if using Sandbox simulator)

### 8.3 Check Payment Status
- Check your application logs for payment status
- Check the database for payment records
- Verify callback is received at `/api/payments/mpesa-callback`

---

## Step 9: Move to Production

### 9.1 Business Registration Requirements
To use M-Pesa in production, you need:
- Registered business
- Business registration certificate
- Valid business bank account
- Tax compliance certificate

### 9.2 Apply for Production Access
1. Log in to Developer Portal
2. Go to **"My Apps"**
3. Click on your app
4. Click **"Request Production Access"**
5. Fill in business details
6. Upload required documents
7. Submit for review

### 9.3 Get Production Credentials
Once approved:
- You'll receive your production shortcode
- You'll get your production passkey
- Update your `.env` with production values

### 9.4 Update Environment Variables
```env
# Production M-Pesa Configuration
MPESA_CONSUMER_KEY=your_production_consumer_key
MPESA_CONSUMER_SECRET=your_production_consumer_secret
MPESA_SHORTCODE=your_business_shortcode
MPESA_PASSKEY=your_production_passkey
```

---

## Step 10: Security Best Practices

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
- Double-check your Consumer Key and Secret
- Make sure there are no extra spaces
- Verify you're using the correct environment (Sandbox vs Production)

### Issue: "Callback not received"
**Solution**:
- Check your `NEXTAUTH_URL` is correct
- Verify the callback endpoint is accessible
- Check firewall settings
- For local testing, use ngrok to expose your localhost

### Issue: "STK Push not working"
**Solution**:
- Verify phone number format (254XXXXXXXXX)
- Check if you're using test phone number in Sandbox
- Verify shortcode is correct
- Check app permissions in Developer Portal

### Issue: "Access token expired"
**Solution**:
- The code automatically refreshes tokens
- If issues persist, check your Consumer Key/Secret
- Verify network connectivity

---

## Additional Resources

- **Safaricom Developer Portal**: https://developer.safaricom.co.ke/
- **Daraja API Documentation**: https://developer.safaricom.co.ke/docs
- **STK Push API Docs**: https://developer.safaricom.co.ke/APIs/MpesaExpressSimulate
- **Support**: support@safaricom.co.ke

---

## Quick Reference

### Sandbox Credentials Format
```env
MPESA_CONSUMER_KEY=<from_developer_portal>
MPESA_CONSUMER_SECRET=<from_developer_portal>
MPESA_SHORTCODE=174379
MPESA_PASSKEY=<from_developer_portal>
```

### Production Credentials Format
```env
MPESA_CONSUMER_KEY=<production_key>
MPESA_CONSUMER_SECRET=<production_secret>
MPESA_SHORTCODE=<your_business_shortcode>
MPESA_PASSKEY=<production_passkey>
```

### Phone Number Format
- Always use format: `254XXXXXXXXX` (no spaces, no +)
- Example: `254712345678`
- Remove leading 0 if present: `0712345678` → `254712345678`

---

## Next Steps

After completing this setup:
1. ✅ Test with Sandbox credentials
2. ✅ Verify payment flow works
3. ✅ Test callback handling
4. ✅ Apply for production access (if needed)
5. ✅ Deploy with production credentials

---

**Need Help?** Contact Safaricom Developer Support or check the official documentation.
