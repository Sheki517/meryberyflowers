# Webhook Setup - Final Steps

## ✅ ngrok is Running!

Your ngrok URL is:
```
https://seasonable-callisthenic-wai.ngrok-free.dev
```

## ⚠️ Next Step: Start Your Server

The webhook endpoint isn't accessible yet because your **Next.js server needs to be running**.

### Step 1: Start Your Server

In a **new terminal window**, run:

```bash
cd /Users/sheki/Desktop/myproject
npm run dev
```

Your server should start on `http://localhost:3001`

### Step 2: Verify Server is Running

You should see:
```
▲ Next.js 16.1.4
- Local:        http://localhost:3001
```

### Step 3: Test Webhook Endpoint

Once the server is running, test the webhook URL:

**Option A: Open in Browser**
```
https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback
```

You should see:
```json
{
  "success": true,
  "message": "Webhook endpoint is accessible",
  "timestamp": "...",
  "endpoint": "/api/payments/mpesa-callback"
}
```

**Option B: Test with curl**
```bash
curl https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback
```

### Step 4: Update Webhook URL in Flutterwave

1. Go to: https://dashboard.flutterwave.com/
2. Navigate to: **Settings** → **Webhooks** → **Test webhooks**
3. Update webhook URL to:
   ```
   https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback
   ```
4. Make sure:
   - ✅ Uses `https://` (not `http://`)
   - ✅ No trailing slash
   - ✅ Includes `/api/payments/mpesa-callback`
5. **Secret hash** (optional): Use the one from your `.env.local`:
   ```
   56f5ebe1545b82a42f7d2a491542ac33a05e440f0744729862a1f5b5e183da45
   ```
6. Click **"Save"**

### Step 5: Test the Webhook

1. Make a test M-Pesa payment
2. Check your **server terminal** - you should see:
   ```
   Payment webhook received: {...}
   ```
3. Check **ngrok web interface**: http://127.0.0.1:4040
   - You should see the webhook request there
4. Check **Flutterwave dashboard** → **Settings** → **Webhooks** → **Webhook Logs**
   - Delivery status should be "Delivered" or "Success"

## Quick Checklist

- [x] ngrok is running ✅
- [ ] Next.js server is running (port 3001)
- [ ] Webhook endpoint is accessible (test in browser)
- [ ] Webhook URL updated in Flutterwave dashboard
- [ ] Test payment made
- [ ] Webhook received in server logs

## Troubleshooting

### "Could not resolve host"
- **Problem**: Server isn't running
- **Fix**: Start server with `npm run dev`

### "Connection refused"
- **Problem**: Server is on wrong port
- **Fix**: Make sure server is on port 3001, or update ngrok: `ngrok http 3000`

### Webhook still not working
1. Check server logs for errors
2. Check ngrok web interface (http://127.0.0.1:4040) for requests
3. Verify webhook URL is correct in Flutterwave dashboard
4. Make sure secret hash matches (if using one)

## Your Current Setup

- **ngrok URL**: `https://seasonable-callisthenic-wai.ngrok-free.dev`
- **Webhook URL**: `https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback`
- **Server Port**: `3001` (make sure server is running on this port)

## Next Steps

1. **Start your server**: `npm run dev`
2. **Test the webhook URL** in browser
3. **Update Flutterwave dashboard** with the webhook URL
4. **Make a test payment**
5. **Check server logs** for webhook received

Once all these are done, Flutterwave should be able to send webhooks successfully! 🎉
