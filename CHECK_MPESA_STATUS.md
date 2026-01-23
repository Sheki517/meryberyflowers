# How to Check if M-Pesa Request Was Sent

## Quick Check Steps

### 1. Check Your Server Terminal

Look at the terminal where you're running `npm run dev`. After you click "Pay", you should see logs like:

```
Initiating Flutterwave M-Pesa payment: {
  originalPhone: '254712345678',
  formattedPhone: '254712345678',
  amount: 14.99,
  orderId: 'cmkqcdjv1000arsoy9289wdls'
}

Flutterwave M-Pesa payload: {
  phone_number: '254712345678',
  amount: 15,
  currency: 'KES',
  ...
}

Flutterwave M-Pesa response: {
  status: 'success',
  message: '...',
  data: {...}
}
```

**What this tells you:**
- ✅ If `status: 'success'` or `status: 'pending'` → Request was sent to Flutterwave
- ❌ If you see errors → There's a problem

### 2. Check Flutterwave Dashboard

1. Go to: https://dashboard.flutterwave.com/
2. Log in with your Flutterwave account
3. Click **"Transactions"** in the sidebar
4. Click **"All Transactions"**
5. Look for your recent transaction (should show the amount and phone number)

**Transaction Status:**
- **Pending** = Request sent, waiting for user to complete on phone
- **Successful** = Payment completed
- **Failed** = There was an error

### 3. Why You Might Not See the Prompt

#### Reason 1: Sandbox Mode ⚠️
**You're using Flutterwave Sandbox** (`FLUTTERWAVE_ENV=sandbox`)

**Important**: Flutterwave sandbox is a test environment that:
- ✅ Creates transactions in the system
- ✅ Tests the API integration
- ❌ **May NOT send real STK Push prompts to your phone**

**This is normal for sandbox testing!** The transaction is created, but you won't see a real phone prompt.

#### Reason 2: Currency Issue
Your order shows **USD 14.99**, but M-Pesa uses **KES (Kenyan Shillings)**.

The code converts it, but check:
- Is the amount being converted correctly?
- Is the currency set to KES in the Flutterwave request?

#### Reason 3: Phone Number
- Must be registered with M-Pesa
- Must be in format: `254XXXXXXXXX`
- In sandbox, only test numbers may work

### 4. What to Do

#### Option A: Verify in Dashboard (Recommended)
1. Check Flutterwave dashboard
2. If transaction shows as "pending" → Request was sent successfully
3. Sandbox may not show real prompts (this is normal)

#### Option B: Use Test Number
Try the Flutterwave test number:
```
254708374149
```

#### Option C: Switch to Live Mode (For Real Testing)
To receive real prompts:
1. Complete business verification in Flutterwave
2. Get Live API keys
3. Update `.env.local`:
   ```env
   FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-live-...
   FLUTTERWAVE_SECRET_KEY=FLWSECK-live-...
   FLUTTERWAVE_ENV=live
   ```
4. Use a real M-Pesa registered phone number

## Next Steps

1. **Check your server terminal** - Look for the Flutterwave response logs
2. **Check Flutterwave Dashboard** - See if the transaction was created
3. **Share what you see** - This will help diagnose the issue

The most likely reason: **Sandbox mode doesn't send real phone prompts** - this is expected behavior for testing!
