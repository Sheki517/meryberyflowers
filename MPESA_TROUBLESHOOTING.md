# M-Pesa Prompt Not Appearing - Troubleshooting Guide

## Why You're Not Seeing the Prompt

### 1. **Sandbox Mode Limitation** ⚠️

**You're currently using Flutterwave Sandbox** (`FLUTTERWAVE_ENV=sandbox`)

**Important**: Flutterwave sandbox may NOT send real STK Push prompts to your phone. It's a test environment that:
- Creates transactions in the system
- May not trigger actual phone prompts
- Is designed for testing the API flow, not real phone interactions

### 2. **Check Server Logs**

Look at your terminal where `npm run dev` is running. You should see logs like:

```
Initiating Flutterwave M-Pesa payment: {
  originalPhone: '...',
  formattedPhone: '254...',
  amount: ...,
  orderId: '...'
}
Flutterwave M-Pesa response: {
  status: 'success' or 'pending',
  message: '...',
  data: {...}
}
```

**What to check:**
- ✅ If you see `status: 'success'` or `status: 'pending'` → Request was sent successfully
- ❌ If you see errors → There's a problem with the request

### 3. **Check Flutterwave Dashboard**

1. Go to [Flutterwave Dashboard](https://dashboard.flutterwave.com/)
2. Navigate to **Transactions** → **All Transactions**
3. Look for your recent transaction
4. Check the status:
   - **Pending** = Request sent, waiting for user action
   - **Successful** = Payment completed
   - **Failed** = There was an error

### 4. **Currency Issue** 💰

**I noticed your order shows "USD 14.99"**

M-Pesa payments should be in **KES (Kenyan Shillings)**, not USD!

The code converts the amount, but if your cart is in USD, you might need to:
- Convert USD to KES first
- Or ensure your cart uses KES currency

### 5. **Phone Number Format**

Make sure you entered the phone number in one of these formats:
- `254712345678` (with country code)
- `0712345678` (local format - will be converted)

**Common mistakes:**
- ❌ `+254712345678` (has + sign)
- ❌ `254 712 345 678` (has spaces)
- ✅ `254712345678` (correct)

### 6. **Sandbox Test Numbers**

In sandbox mode, Flutterwave may only work with specific test numbers:
- `254708374149` (Flutterwave test number)

**Real phone numbers may not receive prompts in sandbox mode.**

## Solutions

### Solution 1: Check Transaction Status

1. **Check your server terminal** for the Flutterwave response
2. **Check Flutterwave Dashboard** → Transactions
3. If transaction shows as "pending" → The request was sent, but sandbox may not show prompts

### Solution 2: Use Test Number

Try using the Flutterwave test number:
```
254708374149
```

### Solution 3: Switch to Production (For Real Testing)

To receive real prompts, you need to:
1. Complete business verification in Flutterwave
2. Switch to Live Mode
3. Update `.env.local`:
   ```env
   FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-live-...
   FLUTTERWAVE_SECRET_KEY=FLWSECK-live-...
   FLUTTERWAVE_ENV=live
   ```
4. Use a real M-Pesa registered phone number

### Solution 4: Check Currency Conversion

If your cart is in USD but M-Pesa needs KES, we may need to add currency conversion. The current code sends the amount directly, which might cause issues.

## Quick Diagnostic Steps

1. ✅ **Check server logs** - Look for Flutterwave response
2. ✅ **Check Flutterwave Dashboard** - See transaction status
3. ✅ **Verify phone number format** - Must be `254XXXXXXXXX`
4. ✅ **Try test number** - `254708374149`
5. ✅ **Check currency** - Should be KES, not USD

## What to Share for Help

If you still don't see the prompt, share:
1. What you see in server logs (the Flutterwave response)
2. What the Flutterwave dashboard shows for the transaction
3. The phone number you used
4. Whether you're in sandbox or live mode

## Important Note

**Sandbox mode is for testing the API integration, not for receiving real phone prompts.** To test actual phone prompts, you need to use Flutterwave's Live mode with a verified business account.
