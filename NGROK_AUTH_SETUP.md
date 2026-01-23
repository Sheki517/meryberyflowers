# ngrok Authentication Setup

## Step 1: Sign Up for ngrok Account

1. Go to: https://dashboard.ngrok.com/signup
2. Sign up with your email (or use Google/GitHub)
3. Verify your email if required

## Step 2: Get Your Authtoken

1. After signing up, go to: https://dashboard.ngrok.com/get-started/your-authtoken
2. You'll see your authtoken (looks like: `2abc123def456ghi789jkl012mno345pqr678stu901vwx234yz_5ABCDEFGHIJKLMNOPQRSTUVWXYZ`)
3. **Copy the authtoken** (you'll need it in the next step)

## Step 3: Configure ngrok with Your Authtoken

Run this command in your terminal (replace `YOUR_AUTHTOKEN` with the actual token):

```bash
ngrok config add-authtoken YOUR_AUTHTOKEN
```

**Example:**
```bash
ngrok config add-authtoken 2abc123def456ghi789jkl012mno345pqr678stu901vwx234yz_5ABCDEFGHIJKLMNOPQRSTUVWXYZ
```

You should see:
```
Authtoken saved to configuration file: /Users/sheki/.ngrok2/ngrok.yml
```

## Step 4: Verify Setup

Test that ngrok is working:

```bash
ngrok http 3001
```

You should now see:
```
ngrok

Session Status                online
Account                       your-email@example.com
Version                       3.x.x
Region                        United States (us)
...
Forwarding                    https://abc123def456.ngrok.io -> http://localhost:3001
```

## Step 5: Get Your ngrok URL

Once ngrok is running, you'll see your URL in the terminal:
- **Your ngrok URL:** `https://abc123def456.ngrok.io`
- **Your webhook URL:** `https://abc123def456.ngrok.io/api/payments/mpesa-callback`

You can also view it in the web interface:
- Open: http://127.0.0.1:4040

## Quick Reference

```bash
# 1. Sign up: https://dashboard.ngrok.com/signup
# 2. Get authtoken: https://dashboard.ngrok.com/get-started/your-authtoken
# 3. Configure:
ngrok config add-authtoken YOUR_AUTHTOKEN

# 4. Start ngrok:
ngrok http 3001

# 5. View web interface:
open http://127.0.0.1:4040
```

## Troubleshooting

### "authtoken not found"
- Make sure you copied the entire authtoken
- Check for any extra spaces
- Try running the command again

### "authentication failed"
- Verify your authtoken is correct
- Make sure you're signed in to ngrok dashboard
- Try getting a new authtoken from the dashboard

### Still having issues?
- Check ngrok docs: https://ngrok.com/docs/errors/err_ngrok_4018
- Make sure ngrok is up to date: `ngrok update`
