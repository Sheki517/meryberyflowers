# Quick Start: Get Your ngrok URL

## Step 1: Install ngrok

### Option A: Download Directly (Easiest)

1. Go to: https://ngrok.com/download
2. Download for macOS
3. Extract the `ngrok` file
4. Move it to a location in your PATH, or use it directly:

```bash
# If you downloaded to Downloads folder
chmod +x ~/Downloads/ngrok
~/Downloads/ngrok http 3001
```

### Option B: Using npm (If you have npm)

```bash
npm install -g ngrok
```

### Option C: Using Homebrew (If permissions are fixed)

```bash
brew install ngrok/ngrok/ngrok
```

## Step 2: Start Your Development Server

Make sure your Next.js server is running:

```bash
npm run dev
```

Your server should be on `http://localhost:3001` (based on your NEXTAUTH_URL)

## Step 3: Start ngrok

In a **new terminal window**, run:

```bash
ngrok http 3001
```

You'll see output like:
```
ngrok

Session Status                online
Account                       your-email@example.com
Version                       3.x.x
Region                        United States (us)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123def456.ngrok.io -> http://localhost:3001

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

## Step 4: Copy Your ngrok URL

**Your ngrok URL is:** `https://abc123def456.ngrok.io` (the "Forwarding" line)

**Your webhook URL will be:** `https://abc123def456.ngrok.io/api/payments/mpesa-callback`

## Step 5: View ngrok Web Interface (Optional)

Open in browser: `http://127.0.0.1:4040`

This shows:
- All requests to your ngrok URL
- Request/response details
- Your current ngrok URL

## Important Notes

⚠️ **ngrok URLs change**: Each time you restart ngrok, you get a new URL. You'll need to update the webhook URL in Flutterwave dashboard.

💡 **Free ngrok limitation**: Free ngrok URLs expire after 2 hours. For persistent testing, consider:
- ngrok paid plan (static domains)
- Use a staging server

## Quick Commands

```bash
# Start ngrok (in new terminal)
ngrok http 3001

# Check if ngrok is running
curl http://127.0.0.1:4040/api/tunnels 2>/dev/null | grep -o '"public_url":"[^"]*' | cut -d'"' -f4

# View ngrok web interface
open http://127.0.0.1:4040
```

## Troubleshooting

### "ngrok: command not found"
- Make sure ngrok is installed
- Check if it's in your PATH
- Try using full path: `~/Downloads/ngrok http 3001`

### "Port 3001 already in use"
- Make sure your Next.js server is running on port 3001
- Or change ngrok to match your server port: `ngrok http 3000`

### "ngrok session expired"
- Restart ngrok to get a new URL
- Update webhook URL in Flutterwave dashboard
