# How to Find Your Flutterwave Transaction ID

## Method 1: From Server Logs (Easiest)

After making a payment, check your **server terminal** (where `npm run dev` is running).

Look for this line:
```
=== M-PESA STK PUSH SUCCESS ===
Transaction Reference: ORDER-cmkqcwq27000erscyaxxleiku-1769141060012
Flutterwave ID: 9961235
```

**The Flutterwave ID is the number you need!** (e.g., `9961235`)

Then verify it:
```
http://localhost:3001/api/payments/verify-flutterwave?id=9961235
```

## Method 2: From Flutterwave Email

1. Open the email from Flutterwave
2. Look for:
   - **Transaction ID** or **Transaction Reference**
   - Usually a number like: `9961235` or `1803299129`
   - Or a reference like: `ORDER-cmkqcwq27000erscyaxxleiku-1769141060012`

3. If you see a reference (starts with "ORDER-"), you need the **numeric ID** instead
   - Check your server logs for the Flutterwave ID
   - Or try searching in Flutterwave dashboard

## Method 3: From Flutterwave Dashboard

1. Go to: https://dashboard.flutterwave.com/
2. Navigate to **Transactions** → **All Transactions**
3. Find your transaction
4. Click on it to see details
5. Look for **Transaction ID** (the numeric ID, not the reference)

## Method 4: From Your Database

If you have access to your database, check the `Payment` table:

```sql
SELECT * FROM Payment WHERE method = 'MPESA' ORDER BY createdAt DESC LIMIT 5;
```

Look for the `transactionId` field - this might contain the Flutterwave ID or reference.

## Common ID Formats

Flutterwave uses different ID formats:

1. **Numeric ID** (for verification): `9961235`
   - Use this with: `/api/payments/verify-flutterwave?id=9961235`

2. **Transaction Reference (tx_ref)**: `ORDER-cmkqcwq27000erscyaxxleiku-1769141060012`
   - This is what we create, but Flutterwave needs the numeric ID for verification

3. **Flutterwave Reference (flw_ref)**: `1803299129`
   - This is Flutterwave's internal reference

## Quick Check: What ID Do You Have?

### If you have a number like `9961235`:
✅ Use it directly:
```
http://localhost:3001/api/payments/verify-flutterwave?id=9961235
```

### If you have a reference like `ORDER-xxx-xxx`:
❌ This won't work directly. You need the numeric ID.
- Check your server logs for "Flutterwave ID: XXXX"
- Or find it in the Flutterwave dashboard

### If you have an email but no ID:
1. Check the email for any numbers (transaction ID)
2. Check your server logs
3. Check Flutterwave dashboard

## Still Can't Find It?

1. **Check your server logs** - This is the most reliable way
2. **Make a new test payment** - Watch the logs for the Flutterwave ID
3. **Check ngrok web interface** - http://127.0.0.1:4040 - Look for webhook requests with transaction details

## Example: Finding ID from Logs

When you make a payment, your server should show:
```
=== FLUTTERWAVE M-PESA REQUEST ===
...
=== FLUTTERWAVE M-PESA RESPONSE ===
...
=== M-PESA STK PUSH SUCCESS ===
Transaction Reference: ORDER-cmkqcwq27000erscyaxxleiku-1769141060012
Flutterwave ID: 9961235  ← THIS IS THE ID YOU NEED!
```

Copy that number (`9961235`) and use it:
```
http://localhost:3001/api/payments/verify-flutterwave?id=9961235
```
