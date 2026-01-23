# Flutterwave Webhook Troubleshooting

## Problem: Webhooks Not Reaching Your Server

Flutterwave sent an email saying webhooks aren't reaching your server. Let's fix this!

## Quick Checklist

- [ ] ngrok is running
- [ ] Your Next.js server is running
- [ ] Webhook URL is correctly configured in Flutterwave dashboard
- [ ] Webhook endpoint is accessible
- [ ] Server can receive POST requests

## Step 1: Verify ngrok is Running

Check if ngrok is running in a terminal:

```bash
# You should see something like:
ngrok

Session Status                online
Forwarding                    https://seasonable-callisthenic-wai.ngrok-free.dev -> http://localhost:3001
```

**If ngrok is NOT running:**
1. Start it: `ngrok http 3001`
2. Copy the new URL (it might have changed)
3. Update webhook URL in Flutterwave dashboard

## Step 2: Verify Your Server is Running

Make sure your Next.js server is running:

```bash
npm run dev
```

Your server should be on: `http://localhost:3001`

## Step 3: Test Webhook Endpoint Manually

Test if your webhook endpoint is accessible:

### A. Test via Browser (GET request)

Open in browser:
```
https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback
```

You should see a response (even if it's an error - that means it's accessible).

### B. Test via curl (POST request)

```bash
curl -X POST https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

You should see a response from your server.

### C. Check ngrok Web Interface

Open: http://127.0.0.1:4040

This shows all requests to your ngrok URL. If you see requests here, ngrok is working.

## Step 4: Verify Webhook URL in Flutterwave Dashboard

1. Go to: https://dashboard.flutterwave.com/
2. Navigate to: **Settings** → **Webhooks** → **Test webhooks**
3. Check your webhook URL:
   ```
   https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback
   ```
4. Make sure:
   - URL is correct (no typos)
   - Uses `https://` (not `http://`)
   - Includes `/api/payments/mpesa-callback` at the end
   - No trailing slash

## Step 5: Common Issues and Fixes

### Issue 1: ngrok URL Changed

**Problem:** You restarted ngrok and got a new URL, but didn't update Flutterwave.

**Fix:**
1. Get your current ngrok URL (from ngrok terminal)
2. Update webhook URL in Flutterwave dashboard
3. Save changes

### Issue 2: Server Not Running

**Problem:** Your Next.js server is not running.

**Fix:**
```bash
npm run dev
```

Make sure it's running on port 3001 (or update ngrok to match your port).

### Issue 3: Wrong Port

**Problem:** Server is on port 3000, but ngrok is forwarding to 3001.

**Fix:**
- Either: Update ngrok: `ngrok http 3000`
- Or: Update server to run on 3001: `PORT=3001 npm run dev`

### Issue 4: Webhook Endpoint Not Responding

**Problem:** The endpoint exists but returns errors.

**Fix:**
1. Check server logs for errors
2. Test the endpoint manually (see Step 3)
3. Make sure the endpoint accepts POST requests

### Issue 5: Secret Hash Mismatch

**Problem:** Webhook signature verification is failing.

**Fix:**
1. Check `FLUTTERWAVE_SECRET_HASH` in `.env.local`
2. Make sure it matches the secret hash in Flutterwave dashboard
3. Or temporarily disable signature verification for testing

## Step 6: Test Webhook with Flutterwave

After fixing the issues:

1. Make a test payment
2. Check your server logs for:
   ```
   Payment webhook received: {...}
   ```
3. Check ngrok web interface (http://127.0.0.1:4040) for the webhook request
4. Check Flutterwave dashboard → **Settings** → **Webhooks** → **Webhook Logs** for delivery status

## Step 7: Verify Webhook is Working

### Check Server Logs

After making a payment, you should see in your server terminal:
```
Payment webhook received: {...}
Flutterwave M-Pesa payment successful: {...}
```

### Check ngrok Web Interface

1. Open: http://127.0.0.1:4040
2. Look for POST requests to `/api/payments/mpesa-callback`
3. Check the response status (should be 200)

### Check Flutterwave Dashboard

1. Go to **Settings** → **Webhooks** → **Webhook Logs**
2. Look for recent webhook attempts
3. Check delivery status (should be "Delivered" or "Success")

## Quick Test Script

Run this to test your webhook endpoint:

```bash
# Test 1: Check if ngrok is accessible
curl https://seasonable-callisthenic-wai.ngrok-free.dev

# Test 2: Check if webhook endpoint exists
curl https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback

# Test 3: Send a test POST request
curl -X POST https://seasonable-callisthenic-wai.ngrok-free.dev/api/payments/mpesa-callback \
  -H "Content-Type: application/json" \
  -d '{"event": "test", "data": {"tx_ref": "test-123"}}'
```

## Still Not Working?

1. **Check ngrok status**: Is it still running?
2. **Check server status**: Is your Next.js server running?
3. **Check webhook URL**: Is it correct in Flutterwave dashboard?
4. **Check server logs**: Are there any errors?
5. **Test manually**: Use curl to test the endpoint

## Need More Help?

If webhooks still aren't working:
1. Share your server logs
2. Share ngrok web interface screenshot
3. Share Flutterwave webhook configuration
4. Test the endpoint manually and share the response
