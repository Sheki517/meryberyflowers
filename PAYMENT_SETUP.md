# Payment Integration Setup Guide

This guide will help you set up M-Pesa and PayPal payment integrations for the Merybery Flowers platform.

## Environment Variables

Add the following environment variables to your `.env.local` file:

### PayPal Configuration

For detailed step-by-step instructions, see **[PAYPAL_SETUP_GUIDE.md](./PAYPAL_SETUP_GUIDE.md)**

Quick setup:
1. Go to [PayPal Developer Dashboard](https://developer.paypal.com/)
2. Create a new app or use an existing one
3. Get your Client ID and Secret
4. Add to `.env.local`:

```env
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_ENV=sandbox  # Use 'production' for live payments
```

### M-Pesa via Flutterwave Configuration

**Recommended**: We're using Flutterwave for M-Pesa payments as it provides a more reliable API than M-Pesa Daraja.

For detailed step-by-step instructions, see **[FLUTTERWAVE_SETUP_GUIDE.md](./FLUTTERWAVE_SETUP_GUIDE.md)**

Quick setup:
1. Register at [Flutterwave Dashboard](https://dashboard.flutterwave.com/)
2. Complete business verification (for production)
3. Get your Public Key, Secret Key, and Secret Hash
4. Add to `.env.local`:

```env
FLUTTERWAVE_PUBLIC_KEY=FLWPUBK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_SECRET_KEY=FLWSECK-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
FLUTTERWAVE_SECRET_HASH=your_secret_hash_here
FLUTTERWAVE_ENV=sandbox  # Use 'live' for production
```

### Alternative: M-Pesa Daraja API (Legacy)

If you prefer to use M-Pesa Daraja directly, see **[MPESA_SETUP_GUIDE.md](./MPESA_SETUP_GUIDE.md)** for instructions.

### NextAuth Configuration

```env
NEXTAUTH_URL=http://localhost:3000  # Your app URL
NEXTAUTH_SECRET=your_random_secret_here  # Generate a random string
```

## Payment Flow

### PayPal Flow

1. User selects PayPal as payment method
2. System creates a PayPal order
3. User is redirected to PayPal for approval
4. After approval, PayPal redirects back with a token
5. System captures the payment
6. Order is confirmed

### M-Pesa Flow (via Flutterwave)

1. User selects M-Pesa and enters phone number
2. System initiates M-Pesa payment via Flutterwave API
3. User receives STK Push prompt on their phone
4. User enters M-Pesa PIN
5. Payment is processed
6. Flutterwave sends webhook to `/api/payments/mpesa-callback`
7. Order is confirmed

## Testing

### PayPal Sandbox

- Use PayPal sandbox accounts for testing
- Test with different payment scenarios (success, failure, cancellation)

### M-Pesa Sandbox

- Use test phone numbers: 254708374149
- Test with different amounts
- Monitor callback responses

## Production Checklist

- [ ] Update `PAYPAL_ENV` to `production`
- [ ] Use production M-Pesa credentials
- [ ] Update `NEXTAUTH_URL` to production URL
- [ ] Set up proper webhook endpoints
- [ ] Test all payment flows
- [ ] Set up error monitoring
- [ ] Configure proper logging

## Support

For issues or questions:
- PayPal: [PayPal Developer Support](https://developer.paypal.com/support/)
- M-Pesa: [Safaricom Developer Support](https://developer.safaricom.co.ke/support)
