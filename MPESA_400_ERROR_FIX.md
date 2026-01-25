# Fixing M-Pesa 400 Authentication Error

## Error: "M-Pesa authentication failed: Request failed with status code 400"

This error means your credentials are being read, but M-Pesa is rejecting the authentication request.

---

## Quick Fixes

### 1. Verify Credentials in Vercel

**Check for common issues:**

✅ **No extra spaces** - Make sure values don't have spaces before/after  
✅ **No quotes** - Values should NOT be wrapped in quotes in Vercel  
✅ **Exact match** - Copy-paste directly from Safaricom portal  

**Correct format in Vercel:**
```
MPESA_CONSUMER_KEY = xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX
```

**Wrong format (with quotes):**
```
MPESA_CONSUMER_KEY = "xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX"
```

---

### 2. Verify All Variables Are Set

Make sure these 6 variables exist in Vercel:

- [ ] `MPESA_CONSUMER_KEY`
- [ ] `MPESA_CONSUMER_SECRET`
- [ ] `MPESA_SHORTCODE`
- [ ] `MPESA_PASSKEY`
- [ ] `MPESA_ENV`
- [ ] `MPESA_CALLBACK_URL`

---

### 3. Check Variable Values

**MPESA_CONSUMER_KEY should be:**
```
xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX
```

**MPESA_CONSUMER_SECRET should be:**
```
ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa
```

**MPESA_ENV should be:**
```
sandbox
```
(Not "Sandbox", "SANDBOX", or anything else - exactly "sandbox")

---

### 4. Redeploy After Adding Variables

**Important:** After adding/updating environment variables:
1. Go to **Deployments** tab
2. Click **"..."** on latest deployment
3. Click **"Redeploy"**
4. Wait for deployment to complete

Environment variables only take effect after redeployment!

---

### 5. Test OAuth Endpoint Directly

You can test if your credentials work by running this in terminal:

```bash
curl -X GET "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials" \
  -H "Authorization: Basic $(echo -n 'xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX:ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa' | base64)"
```

**Expected response (success):**
```json
{
  "access_token": "ABC123...",
  "expires_in": "3599"
}
```

**If you get 400 error:**
- Credentials might be wrong
- Check Safaricom Developer Portal for correct values

---

### 6. Check Vercel Function Logs

1. Go to Vercel Dashboard → Your Project
2. Click **"Functions"** tab
3. Find `/api/payments` function
4. Click on recent invocations
5. Check logs for detailed error messages

Look for:
- Exact error message from M-Pesa
- Request URL being used
- Response status and body

---

### 7. Common Causes of 400 Error

| Issue | Solution |
|-------|----------|
| Wrong Consumer Key | Copy exact key from Safaricom portal |
| Wrong Consumer Secret | Copy exact secret from Safaricom portal |
| Extra spaces/quotes | Remove all spaces and quotes in Vercel |
| Wrong environment | Set `MPESA_ENV=sandbox` (lowercase) |
| Not redeployed | Redeploy after adding variables |
| Credentials expired | Regenerate in Safaricom portal |

---

### 8. Regenerate Credentials (If Needed)

If credentials still don't work:

1. Go to Safaricom Developer Portal
2. Navigate to your app
3. Look for **"Regenerate Keys"** or **"Reset Credentials"**
4. Generate new Consumer Key and Secret
5. Update in Vercel environment variables
6. Redeploy

**⚠️ Warning:** Regenerating will invalidate old credentials immediately!

---

## Step-by-Step Verification

### Step 1: Verify in Vercel Dashboard
1. Go to: https://vercel.com/dashboard
2. Select **"meryberyflowers"** project
3. Go to **Settings** → **Environment Variables**
4. Check each variable:
   - Click on variable to view value
   - Verify no extra spaces
   - Verify no quotes around value
   - Verify exact match with Safaricom portal

### Step 2: Check Deployment Logs
1. Go to **Deployments** tab
2. Click on latest deployment
3. Check **Build Logs** for any errors
4. Check **Function Logs** for runtime errors

### Step 3: Test Payment Again
1. Visit: https://meryberyflowers.vercel.app
2. Try making a payment
3. Check browser console for errors
4. Check Vercel function logs

---

## Still Not Working?

If you've tried everything above:

1. **Double-check credentials** in Safaricom Developer Portal
2. **Verify app is active** (not revoked or suspended)
3. **Check API access** - Make sure "M-PESA EXPRESS Sandbox" is enabled
4. **Contact Safaricom Support** if credentials are definitely correct

---

## Quick Test Command

Test your credentials work:

```bash
# Replace with your actual credentials
CONSUMER_KEY="xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX"
CONSUMER_SECRET="ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa"

# Create base64 encoded credentials
CREDENTIALS=$(echo -n "${CONSUMER_KEY}:${CONSUMER_SECRET}" | base64)

# Test OAuth endpoint
curl -X GET "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials" \
  -H "Authorization: Basic ${CREDENTIALS}" \
  -H "Content-Type: application/json"
```

If this returns an access token, your credentials are correct and the issue is in the application code or Vercel configuration.

---

**Most Common Fix:** Remove quotes and spaces from Vercel environment variable values, then redeploy! 🔧
