# How M-Pesa Payment Works - Phone Request Flow

## Yes, It Actually Sends a Request to Your Phone! 📱

When you initiate an M-Pesa payment, here's exactly what happens:

## The Payment Flow

### 1. User Initiates Payment
- User enters phone number (e.g., `254712345678`)
- User clicks "Pay with M-Pesa"
- Your app sends request to Flutterwave API

### 2. Flutterwave Processes Request
- Flutterwave validates the phone number and amount
- Flutterwave sends STK Push request to M-Pesa

### 3. M-Pesa Sends STK Push to Phone 📲
- **M-Pesa sends a real prompt to the phone number**
- The prompt appears on the user's phone screen
- It looks like a normal M-Pesa payment request

### 4. User Sees on Their Phone
The user will see a prompt like:
```
M-Pesa Payment Request
Amount: KES 1,000
To: [Business Name]
Enter your M-Pesa PIN to complete
```

### 5. User Completes Payment
- User enters their M-Pesa PIN
- Payment is processed by M-Pesa
- User receives confirmation SMS from M-Pesa

### 6. Webhook Notification
- M-Pesa notifies Flutterwave
- Flutterwave sends webhook to your server
- Your server updates payment status
- Order is confirmed

## Sandbox vs Production

### Sandbox (Testing)
- **Test phone numbers only**: `254708374149` (Flutterwave test number)
- Real STK Push is sent, but uses test credentials
- No actual money is transferred
- Good for testing the flow

### Production (Live)
- **Any valid M-Pesa registered phone number**
- Real STK Push sent to real phone
- Real money is transferred
- User must have M-Pesa account with sufficient balance

## What You'll See

### On Your Website/App:
```
✅ Payment request sent!
Please check your phone to complete the payment.
```

### On User's Phone:
```
┌─────────────────────────────┐
│   M-Pesa Payment Request    │
├─────────────────────────────┤
│ Amount: KES 1,000.00        │
│ To: Merybery Flowers        │
│                             │
│ Enter your M-Pesa PIN:      │
│ [____]                      │
│                             │
│ [Cancel]  [OK]              │
└─────────────────────────────┘
```

## Testing the Flow

### For Sandbox Testing:
1. Use test phone number: `254708374149`
2. Initiate payment
3. Check Flutterwave dashboard for transaction status
4. The STK Push may not appear on test numbers (depends on Flutterwave sandbox)

### For Production Testing:
1. Use a real M-Pesa registered phone number
2. Ensure the phone has M-Pesa account with balance
3. Initiate payment
4. **You will receive a real STK Push prompt on your phone**
5. Enter your M-Pesa PIN
6. Payment completes

## Important Notes

⚠️ **Real Phone Number Required**: 
- The phone number must be registered with M-Pesa
- The phone must be able to receive M-Pesa prompts
- User must have M-Pesa account with sufficient balance

✅ **It's Real**:
- Yes, it actually sends a request to the phone
- Yes, the user sees a real M-Pesa prompt
- Yes, real money is transferred (in production)
- Yes, the user receives SMS confirmation

## Troubleshooting

### "No prompt received on phone"
- Check phone number format (must be `254XXXXXXXXX`)
- Verify phone is registered with M-Pesa
- Check M-Pesa account has balance
- In sandbox, test numbers may not receive prompts

### "Payment stuck in pending"
- Check webhook is configured correctly
- Verify Flutterwave dashboard for transaction status
- User may not have completed payment on phone

### "Invalid phone number"
- Must be in format: `254XXXXXXXXX` (12 digits)
- Must start with `254` (Kenya country code)
- Remove any spaces or special characters

## Code Flow Summary

```
User enters phone → 
Your app calls Flutterwave API → 
Flutterwave sends STK Push to M-Pesa → 
M-Pesa sends prompt to user's phone 📱 → 
User enters PIN → 
M-Pesa processes payment → 
Webhook sent to your server → 
Payment confirmed ✅
```

## Need Help?

- Check Flutterwave dashboard for transaction logs
- Verify webhook is receiving callbacks
- Test with a real M-Pesa registered number in production
