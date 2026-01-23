# How to Find Your M-Pesa Passkey

The passkey is required for M-Pesa STK Push requests. Here's where to find it in the Safaricom Developer Portal:

## Step-by-Step Guide

### Option 1: Through the Simulate Section (Recommended)

1. **Log in** to [Safaricom Developer Portal](https://developer.safaricom.co.ke/)
2. Go to **"My Apps"** tab
3. Click on your app **"meryberyflowers"**
4. Click on the **"APIs"** tab
5. Look for **"M-Pesa Express"** or **"STK Push"** section
6. Click on **"Simulate"** or **"Test"** button
7. On the right side, you should see:
   - **Shortcode**: 174379 (for sandbox)
   - **Passkey**: Your passkey will be displayed here
   - Copy this passkey

### Option 2: Through App Settings

1. Go to **"My Apps"** → **"meryberyflowers"**
2. Look for **"Credentials"** or **"API Keys"** section
3. Check if there's a **"Passkey"** or **"STK Push Passkey"** field
4. Some apps show it under **"M-Pesa Express Settings"**

### Option 3: Check the API Documentation Tab

1. In your app, go to **"Documentation"** or **"API Reference"**
2. Look for **"M-Pesa Express"** documentation
3. The passkey might be shown in example requests

## If You Still Can't Find It

### For Sandbox Testing:
- The passkey might not be visible for sandbox apps
- Some sandbox implementations use a default passkey
- Try contacting Safaricom support: **apisupport@safaricom.co.ke**

### Alternative: Use Flutterwave
If you can't get the passkey, consider using **Flutterwave** for M-Pesa payments instead:
- More reliable API
- Easier setup
- No passkey required
- See: [FLUTTERWAVE_SETUP_GUIDE.md](./FLUTTERWAVE_SETUP_GUIDE.md)

## Adding Passkey to Your Project

Once you find your passkey, add it to `.env.local`:

```env
MPESA_PASSKEY=your_passkey_here
```

Then restart your server:
```bash
npm run dev
```

## Quick Links

- **Developer Portal**: https://developer.safaricom.co.ke/
- **My Apps**: https://developer.safaricom.co.ke/user/me/apps
- **Support Email**: apisupport@safaricom.co.ke
