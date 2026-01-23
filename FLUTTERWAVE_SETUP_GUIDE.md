# Flutterwave M-Pesa Integration Setup Guide

This guide will help you set up Flutterwave for M-Pesa payments, which provides a more reliable alternative to the M-Pesa Daraja API.

## Why Flutterwave?

- ✅ **More Reliable**: Better API uptime than M-Pesa Daraja
- ✅ **Easier Integration**: Simpler API and better documentation
- ✅ **Pan-African**: Supports multiple payment methods across Africa
- ✅ **Better Support**: 24/7 developer support
- ✅ **Real-time Webhooks**: Instant payment notifications

## Step 1: Create a Flutterwave Account

1. Go to [Flutterwave Dashboard](https://dashboard.flutterwave.com/)
2. Click **"Sign Up"** or **"Get Started"**
3. Fill in your business details:
   - Business name
   - Email address
   - Phone number
   - Country (Kenya)
   - Business type
4. Verify your email address

## Step 2: Complete Business Verification

1. Log in to your Flutterwave dashboard
2. Navigate to **Settings** → **Business Profile**
3. Complete your business verification:
   - Business registration documents
   - Bank account details
   - Identity verification
4. Wait for approval (usually 1-3 business days)

## Step 3: Get Your API Keys

### For Testing (Sandbox):

1. In your Flutterwave dashboard, go to **Settings** → **API Keys**
2. You'll see:
   - **Public Key** (starts with `FLWPUBK-`)
   - **Secret Key** (starts with `FLWSECK-`)
   - **Secret Hash** (for webhook verification)

3. Copy these keys - you'll need them for your `.env.local` file

### For Production:

1. After business verification is approved, switch to **Live Mode**
2. Go to **Settings** → **API Keys** → **Live Keys**
3. Copy your production keys:
   - **Public Key** (starts with `FLWPUBK-`)
   - **Secret Key** (starts with `FLWSECK-`)
   - **Secret Hash** (for webhook verification)

⚠️ **Important**: Never share your Secret Key or Secret Hash publicly!

## Step 4: Configure Environment Variables

Add the following to your `.env.local` file:

```env
# Flutterwave Configuration
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_SECRET_KEY=FLWSECK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_SECRET_HASH=your_secret_hash_here

# Optional: Set environment (sandbox or live)
FLUTTERWAVE_ENV=sandbox  # Use 'live' for production
```

### Example `.env.local`:

```env
DATABASE_URL=file:/Users/sheki/Desktop/myproject/prisma/dev.db

# PayPal Configuration
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_ENV=sandbox

# Flutterwave Configuration (M-Pesa)
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-test-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_SECRET_KEY=FLWSECK-test-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_SECRET_HASH=your_secret_hash_here
FLUTTERWAVE_ENV=sandbox

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
```

## Step 5: Install Flutterwave SDK

Run the following command in your project directory:

```bash
npm install flutterwave-node-v3
```

## Step 6: Configure Webhook URL

Flutterwave needs to send payment status updates to your server:

### For Local Development:

1. Use a service like [ngrok](https://ngrok.com/) to expose your local server:
   ```bash
   ngrok http 3000
   ```
2. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

### For Production:

Use your production domain (e.g., `https://yourdomain.com`)

### Set Webhook in Flutterwave Dashboard:

1. Go to **Settings** → **Webhooks**
2. Click **"Add Webhook"**
3. Enter your webhook URL:
   ```
   https://yourdomain.com/api/payments/mpesa-callback
   ```
   Or for local development with ngrok:
   ```
   https://abc123.ngrok.io/api/payments/mpesa-callback
   ```
4. Select events to listen to:
   - ✅ `charge.completed`
5. Click **"Save"**

## Step 7: Test the Integration

### Test Phone Numbers (Sandbox):

Flutterwave provides test phone numbers for sandbox testing. Check the [Flutterwave Test Cards & Accounts](https://developer.flutterwave.com/docs/test-cards) page for current test numbers.

Common test numbers (may change):
- Phone: `254708374149` (Kenya)
- Amount: Any amount (e.g., `100` KES)

### Testing Steps:

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Go to your checkout page
3. Select **M-Pesa** as payment method
4. Enter a test phone number
5. Complete the payment flow
6. Check your Flutterwave dashboard for transaction status

## Step 8: Verify Webhook

1. Make a test payment
2. Check your server logs for webhook calls
3. Verify in Flutterwave dashboard:
   - Go to **Transactions** → **All Transactions**
   - Find your test transaction
   - Check the webhook delivery status

## Step 9: Go Live

Once testing is complete:

1. Complete business verification in Flutterwave dashboard
2. Switch to **Live Mode** in Flutterwave dashboard
3. Update your `.env.local` with production keys:
   ```env
   FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-live-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   FLUTTERWAVE_SECRET_KEY=FLWSECK-live-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   FLUTTERWAVE_ENV=live
   ```
4. Update webhook URL to production domain
5. Test with a small real transaction first

## Troubleshooting

### Issue: "Flutterwave credentials not configured"

**Solution**: Make sure your `.env.local` file has:
- `FLUTTERWAVE_PUBLIC_KEY`
- `FLUTTERWAVE_SECRET_KEY`

### Issue: Webhook not receiving callbacks

**Solutions**:
1. Check webhook URL is correct in Flutterwave dashboard
2. Ensure your server is accessible (use ngrok for local dev)
3. Check webhook secret hash matches
4. Verify webhook events are enabled

### Issue: Payment stuck in pending

**Solutions**:
1. Check Flutterwave dashboard for transaction status
2. Verify webhook is working (check server logs)
3. Manually verify payment in Flutterwave dashboard
4. Check if customer completed payment on their phone

### Issue: "Invalid phone number format"

**Solution**: Phone numbers should be in international format:
- ✅ Correct: `254708374149` (with country code)
- ✅ Correct: `0708374149` (will be auto-formatted)
- ❌ Wrong: `+254708374149` (plus sign will be removed)

## API Documentation

- **Flutterwave Developer Docs**: https://developer.flutterwave.com/
- **M-Pesa Integration**: https://developer.flutterwave.com/docs/m-pesa
- **Webhooks Guide**: https://developer.flutterwave.com/docs/webhooks
- **Test Cards & Accounts**: https://developer.flutterwave.com/docs/test-cards

## Support

- **Flutterwave Support**: support@flutterwave.com
- **Developer Support**: https://developer.flutterwave.com/support
- **Status Page**: https://status.flutterwave.com/

## Security Best Practices

1. ✅ Never commit `.env.local` to git
2. ✅ Use different keys for sandbox and production
3. ✅ Rotate keys regularly
4. ✅ Verify webhook signatures
5. ✅ Use HTTPS in production
6. ✅ Keep SDK updated: `npm update flutterwave-node-v3`

## Next Steps

After setup:
1. ✅ Test with sandbox accounts
2. ✅ Verify webhook delivery
3. ✅ Test error scenarios
4. ✅ Complete business verification
5. ✅ Switch to production
6. ✅ Monitor transactions in dashboard

---

**Need Help?** Check the [Flutterwave Developer Documentation](https://developer.flutterwave.com/) or contact Flutterwave support.
