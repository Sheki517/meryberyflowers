# Flutterwave Webhook Setup Guide

## Quick Setup for Local Development

### Step 1: Install ngrok (if not already installed)

```bash
# Install ngrok globally
npm install -g ngrok

# Or download from: https://ngrok.com/download
```

### Step 2: Start Your Development Server

```bash
npm run dev
```

Your server should be running on `http://localhost:3001` (based on your NEXTAUTH_URL)

### Step 3: Expose Local Server with ngrok

In a **new terminal window**, run:

```bash
ngrok http 3001
```

You'll see output like:
```
Forwarding  https://abc123def456.ngrok.io -> http://localhost:3001
```

**Copy the HTTPS URL** (e.g., `https://abc123def456.ngrok.io`)

### Step 4: Generate Secret Hash (Optional but Recommended)

You can generate a random secret hash:

```bash
# Generate a random secret hash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Or use any random string (e.g., `my_secret_hash_12345`)

### Step 5: Configure Webhook in Flutterwave Dashboard

1. Go to **Settings** → **Webhooks** → **Test webhooks**
2. **URL**: Enter your ngrok URL + callback path:
   ```
   https://abc123def456.ngrok.io/api/payments/mpesa-callback
   ```
   (Replace `abc123def456.ngrok.io` with your actual ngrok URL)
3. **Secret hash**: Enter the secret hash you generated (or leave empty for testing)
4. **Preferences**:
   - ✅ **Receive webhook response in JSON format** (keep checked)
   - ⬜ **Enable webhook retries** (optional)
   - ⬜ **Enable v3 webhook** (optional)
   - ⬜ **Enable resend webhook from the dashboard** (optional)
5. Click **"Save"**

### Step 6: Add Secret Hash to .env.local

Once you've set the secret hash in Flutterwave dashboard, add it to your `.env.local`:

```env
FLUTTERWAVE_SECRET_HASH=your_secret_hash_here
```

### Step 7: Restart Your Server

```bash
# Stop server (Ctrl+C) and restart
npm run dev
```

## Testing the Webhook

1. Make a test M-Pesa payment
2. Check your server logs for webhook calls
3. Check Flutterwave dashboard → **Transactions** → **All Transactions**
4. Look for webhook delivery status

## Important Notes

⚠️ **ngrok URLs change**: Each time you restart ngrok, you get a new URL. You'll need to update the webhook URL in Flutterwave dashboard.

💡 **Free ngrok limitation**: Free ngrok URLs expire after 2 hours. For persistent testing, consider:
- ngrok paid plan (static domains)
- Use a staging server
- Use a service like [localtunnel](https://localtunnel.github.io/www/) or [serveo](https://serveo.net/)

## Production Setup

For production, use your actual domain:

```
https://yourdomain.com/api/payments/mpesa-callback
```

No ngrok needed for production!
