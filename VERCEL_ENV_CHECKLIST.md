# Vercel Environment Variables Checklist

## Required M-Pesa Daraja Variables

Go to **Vercel Dashboard → Your Project → Settings → Environment Variables** and verify these are set correctly:

### ✅ Variable 1: MPESA_CONSUMER_KEY
- **Key:** `MPESA_CONSUMER_KEY`
- **Value:** `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX`
- **⚠️ IMPORTANT:** 
  - NO quotes around the value
  - NO spaces before or after
  - Copy exactly as shown above
- **Environment:** All (Production, Preview, Development)

### ✅ Variable 2: MPESA_CONSUMER_SECRET
- **Key:** `MPESA_CONSUMER_SECRET`
- **Value:** `ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa`
- **⚠️ IMPORTANT:**
  - NO quotes around the value
  - NO spaces before or after
  - Copy exactly as shown above
- **Environment:** All (Production, Preview, Development)

### ✅ Variable 3: MPESA_SHORTCODE
- **Key:** `MPESA_SHORTCODE`
- **Value:** `174379`
- **Environment:** All

### ✅ Variable 4: MPESA_PASSKEY
- **Key:** `MPESA_PASSKEY`
- **Value:** `bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919`
- **Environment:** All

### ✅ Variable 5: MPESA_ENV
- **Key:** `MPESA_ENV`
- **Value:** `sandbox`
- **⚠️ IMPORTANT:** 
  - Must be exactly `sandbox` (lowercase)
  - NOT `"sandbox"` (no quotes)
  - NOT `production`
- **Environment:** All

### ✅ Variable 6: MPESA_CALLBACK_URL
- **Key:** `MPESA_CALLBACK_URL`
- **Value:** `https://meryberyflowers.vercel.app/api/payments/mpesa-callback`
- **Environment:** All

---

## How to Fix Common Issues

### Issue: 400 Error from M-Pesa OAuth

**Most Common Causes:**

1. **Quotes in Variable Values**
   - ❌ Wrong: `"xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX"`
   - ✅ Correct: `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX`

2. **Spaces Before/After Values**
   - ❌ Wrong: ` xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX `
   - ✅ Correct: `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX`

3. **Wrong MPESA_ENV Value**
   - ❌ Wrong: `"sandbox"` or `production` or `SANDBOX`
   - ✅ Correct: `sandbox` (lowercase, no quotes)

4. **Missing Variables**
   - Make sure ALL 6 variables above are present
   - Check that they're enabled for the correct environments

---

## Step-by-Step Fix

1. **Go to Vercel Dashboard**
   - Navigate to: https://vercel.com/dashboard
   - Select project: **meryberyflowers**
   - Click **Settings** → **Environment Variables**

2. **For Each Variable:**
   - Click on the variable name
   - Click **Edit**
   - **Delete the entire value**
   - **Re-type it exactly** (don't copy-paste if you suspect hidden characters)
   - Make sure NO quotes, NO spaces
   - Click **Save**

3. **Verify MPESA_ENV**
   - Make sure it's exactly: `sandbox` (lowercase, no quotes)

4. **Redeploy**
   - Go to **Deployments** tab
   - Click **"..."** on latest deployment
   - Click **Redeploy**
   - Wait for deployment to complete

5. **Test Payment**
   - Try making an M-Pesa payment
   - Check the logs again (should show detailed error if still failing)

---

## After Redeploying - Check Logs

After redeploying, when you trigger a payment, you should see in the logs:

```
=== M-PESA OAUTH REQUEST ===
URL: https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials
Consumer Key length: 44
Consumer Secret length: 64
Consumer Key starts with: xZKtP8faPO
Base64 credentials length: 144
```

If you see these logs, the credentials are being read correctly. If you still get a 400 error, the logs will show the exact error message from M-Pesa.

---

## Still Getting 400 Error?

If after fixing the variables and redeploying you still get 400:

1. **Check the detailed logs** - Look for `=== M-PESA OAUTH RESPONSE ===` section
2. **Verify credentials in Safaricom Portal** - They might have been regenerated
3. **Check if app is active** - Make sure your Daraja app is active in the Safaricom Developer Portal
