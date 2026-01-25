# M-Pesa Daraja Testing on Vercel - Step by Step Guide

## Prerequisites

✅ M-Pesa Daraja Sandbox Account  
✅ Consumer Key and Consumer Secret  
✅ Passkey from Daraja Dashboard  
✅ Vercel account with deployed project  

---

## Step 1: Get Your M-Pesa Daraja Credentials

### 1.1 Login to Safaricom Developer Portal
- Go to: **https://developer.safaricom.co.ke/**
- Login with your credentials

### 1.2 Navigate to Your App
- Click **"My Apps"** in the navigation
- Select your app: **"meryberyflowers"**

### 1.3 Get Required Information
You'll need:
- **Consumer Key** ✅ (Already have: `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX`)
- **Consumer Secret** ✅ (Already have: `ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa`)
- **Passkey** ⚠️ (Need to get from App Keys section)
- **Shortcode** (Usually `174379` for sandbox)

### 1.4 Get Your Passkey
1. In your app dashboard, click **"App Keys"** or **"Keys"** tab
2. Find **"Passkey"** or **"Initiator Password"**
3. Copy the passkey (it's a long string)
4. **Save it securely** - you'll need it for Step 2

---

## Step 2: Configure Environment Variables in Vercel

### 2.1 Access Vercel Dashboard
1. Go to: **https://vercel.com/dashboard**
2. Select your project: **"meryberyflowers"**
3. Click **"Settings"** tab
4. Click **"Environment Variables"** in the left sidebar

### 2.2 Add M-Pesa Daraja Variables

Add these environment variables one by one:

#### Variable 1: MPESA_CONSUMER_KEY
- **Key:** `MPESA_CONSUMER_KEY`
- **Value:** `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX`
- **Environment:** Select all (Production, Preview, Development)
- Click **"Save"**

#### Variable 2: MPESA_CONSUMER_SECRET
- **Key:** `MPESA_CONSUMER_SECRET`
- **Value:** `ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa`
- **Environment:** Select all (Production, Preview, Development)
- Click **"Save"**

#### Variable 3: MPESA_SHORTCODE
- **Key:** `MPESA_SHORTCODE`
- **Value:** `174379` (Sandbox shortcode)
- **Environment:** Select all
- Click **"Save"**

#### Variable 4: MPESA_PASSKEY
- **Key:** `MPESA_PASSKEY`
- **Value:** `[Paste your Passkey from Step 1.4]`
- **Environment:** Select all
- Click **"Save"**

#### Variable 5: MPESA_ENV
- **Key:** `MPESA_ENV`
- **Value:** `sandbox`
- **Environment:** Select all
- Click **"Save"**

#### Variable 6: MPESA_CALLBACK_URL
- **Key:** `MPESA_CALLBACK_URL`
- **Value:** `https://meryberyflowers.vercel.app/api/payments/mpesa-callback`
- **Environment:** Select all
- Click **"Save"**

### 2.3 Verify All Variables
Make sure you have these 6 variables:
- ✅ `MPESA_CONSUMER_KEY`
- ✅ `MPESA_CONSUMER_SECRET`
- ✅ `MPESA_SHORTCODE`
- ✅ `MPESA_PASSKEY`
- ✅ `MPESA_ENV`
- ✅ `MPESA_CALLBACK_URL`

---

## Step 3: Configure Callback URL in Daraja Dashboard

### 3.1 Set Callback URL
1. Go back to **Safaricom Developer Portal**
2. Navigate to your app: **"meryberyflowers"**
3. Find **"Callback URL"** or **"Webhook URL"** section
4. Set callback URL to:
   ```
   https://meryberyflowers.vercel.app/api/payments/mpesa-callback
   ```
5. Click **"Save"** or **"Update"**

**Note:** This tells M-Pesa where to send payment confirmation webhooks.

---

## Step 4: Redeploy Your Application

### 4.1 Trigger New Deployment
After adding environment variables, you need to redeploy:

**Option A: Via Git Push**
```bash
git push origin main
```
Vercel will automatically deploy with new environment variables.

**Option B: Via Vercel Dashboard**
1. Go to **"Deployments"** tab
2. Click **"..."** on latest deployment
3. Click **"Redeploy"**
4. Confirm redeployment

### 4.2 Wait for Deployment
- Wait for build to complete (usually 1-2 minutes)
- Check build logs for any errors
- Ensure deployment is successful

---

## Step 5: Test M-Pesa Payment

### 5.1 Access Your Deployed Site
1. Go to: **https://meryberyflowers.vercel.app**
2. Make sure site is accessible

### 5.2 Test Payment Flow

#### Step 5.2.1: Add Products to Cart
1. Browse products
2. Click **"Add to Cart"** on any product
3. Go to cart
4. Click **"Proceed to Checkout"**

#### Step 5.2.2: Fill Checkout Information
1. Enter your name and email
2. Select **"M-Pesa"** as payment method
3. Enter test phone number:
   - **Sandbox Test Number:** `254708374149`
   - Or use format: `254XXXXXXXXX` (any 9 digits after 254)

#### Step 5.2.3: Initiate Payment
1. Click **"Pay with M-Pesa"**
2. You should see: **"M-Pesa payment request has been sent. Please complete the payment on your phone."**
3. Check your phone (if using real number) or check Daraja dashboard for test results

### 5.3 Check Payment Status

#### Check in Your App:
1. Go to **Admin Dashboard** → **"Manage Payments"**
2. Look for the payment transaction
3. Status should update from "PENDING" to "COMPLETED" when webhook is received

#### Check in Daraja Dashboard:
1. Go to **Safaricom Developer Portal**
2. Navigate to **"Transactions"** or **"API Logs"**
3. See STK Push requests and responses

---

## Step 6: Verify Webhook is Working

### 6.1 Check Vercel Function Logs
1. Go to Vercel Dashboard
2. Click **"Functions"** tab
3. Find `/api/payments/mpesa-callback`
4. Check logs for incoming webhooks

### 6.2 Test Webhook Endpoint
Visit this URL in your browser:
```
https://meryberyflowers.vercel.app/api/payments/mpesa-callback
```

You should see:
```json
{
  "success": true,
  "message": "Webhook endpoint is accessible",
  "endpoint": "/api/payments/mpesa-callback"
}
```

---

## Step 7: Troubleshooting

### Issue: "M-Pesa authentication failed"

**Solution:**
1. Verify `MPESA_CONSUMER_KEY` and `MPESA_CONSUMER_SECRET` are correct
2. Check for extra spaces or quotes in Vercel environment variables
3. Make sure variables are saved and deployment is redeployed

### Issue: "Invalid phone number format"

**Solution:**
- Use format: `254XXXXXXXXX` (12 digits total)
- Example: `254712345678`
- Remove any spaces or special characters

### Issue: "Payment not updating after webhook"

**Solution:**
1. Check callback URL is set correctly in Daraja dashboard
2. Verify `MPESA_CALLBACK_URL` matches your Vercel URL
3. Check Vercel function logs for webhook errors
4. Ensure payment exists in database with matching `CheckoutRequestID`

### Issue: "STK Push not received on phone"

**Solution:**
- In sandbox mode, use test number: `254708374149`
- Check Daraja dashboard for transaction status
- Verify phone number format is correct
- Check Daraja API logs for errors

### Issue: "Build fails after adding variables"

**Solution:**
1. Check for typos in variable names
2. Ensure all required variables are set
3. Check build logs in Vercel for specific errors
4. Verify no special characters breaking the values

---

## Step 8: Testing Checklist

Before going live, verify:

- [ ] All 6 environment variables are set in Vercel
- [ ] Callback URL is configured in Daraja dashboard
- [ ] Application is redeployed with new variables
- [ ] Webhook endpoint is accessible (`/api/payments/mpesa-callback`)
- [ ] Can initiate STK Push payment
- [ ] Payment status updates after webhook
- [ ] Admin dashboard shows payment correctly
- [ ] Order status changes to "CONFIRMED" after payment

---

## Step 9: Production Setup (When Ready)

When moving to production:

1. **Switch to Production Environment:**
   - Update `MPESA_ENV` to `production`
   - Update `MPESA_BASE_URL` will automatically use production API
   - Get production credentials from Safaricom

2. **Update Credentials:**
   - Get production Consumer Key and Secret
   - Get production Shortcode
   - Get production Passkey

3. **Update Callback URL:**
   - Set production callback URL
   - Ensure HTTPS is enabled

4. **Test Thoroughly:**
   - Test with real phone numbers
   - Verify webhooks are received
   - Check payment processing

---

## Quick Reference

### Environment Variables Summary
```
MPESA_CONSUMER_KEY=xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX
MPESA_CONSUMER_SECRET=ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa
MPESA_SHORTCODE=174379
MPESA_PASSKEY=[Your Passkey from Dashboard]
MPESA_ENV=sandbox
MPESA_CALLBACK_URL=https://meryberyflowers.vercel.app/api/payments/mpesa-callback
```

### Test Phone Numbers
- **Sandbox Test:** `254708374149`
- **Format:** `254XXXXXXXXX` (12 digits total)

### Important URLs
- **Vercel Dashboard:** https://vercel.com/dashboard
- **Daraja Portal:** https://developer.safaricom.co.ke/
- **Your Site:** https://meryberyflowers.vercel.app
- **Webhook Endpoint:** https://meryberyflowers.vercel.app/api/payments/mpesa-callback

---

## Support

If you encounter issues:
1. Check Vercel function logs
2. Check Daraja API logs in developer portal
3. Verify all environment variables are set correctly
4. Ensure callback URL matches exactly

**Happy Testing! 🚀**
