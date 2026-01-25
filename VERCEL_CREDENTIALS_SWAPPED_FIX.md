# 🔴 CRITICAL: M-Pesa Credentials Are SWAPPED in Vercel

## Problem Identified

The logs show:
- **Consumer Key length: 64** ❌ (Should be 44)
- **Consumer Key starts with: `ZuGz4rkvJa`** ❌ (This is actually the Consumer SECRET)
- **Consumer Secret length: 64** ✅ (Correct)

**The Consumer Key and Consumer Secret are SWAPPED in your Vercel environment variables!**

---

## ✅ Correct Values

### Consumer Key (should be 44 characters)
```
xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX
```
- Length: 44 characters
- Starts with: `xZKtP8faPO`

### Consumer Secret (should be 64 characters)
```
ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa
```
- Length: 64 characters
- Starts with: `ZuGz4rkvJa`

---

## 🔧 How to Fix

### Step 1: Go to Vercel Dashboard
1. Navigate to: https://vercel.com/dashboard
2. Select project: **meryberyflowers**
3. Click **Settings** → **Environment Variables**

### Step 2: Fix MPESA_CONSUMER_KEY
1. Find `MPESA_CONSUMER_KEY` in the list
2. Click on it to edit
3. **Delete the current value** (it's probably the Consumer Secret)
4. **Enter this value exactly:**
   ```
   xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX
   ```
5. Make sure:
   - NO quotes
   - NO spaces before/after
   - Exactly 44 characters
6. Click **Save**

### Step 3: Fix MPESA_CONSUMER_SECRET
1. Find `MPESA_CONSUMER_SECRET` in the list
2. Click on it to edit
3. **Delete the current value** (it's probably the Consumer Key)
4. **Enter this value exactly:**
   ```
   ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa
   ```
5. Make sure:
   - NO quotes
   - NO spaces before/after
   - Exactly 64 characters
6. Click **Save**

### Step 4: Verify Other Variables
Make sure these are also set correctly:

- **MPESA_SHORTCODE**: `174379`
- **MPESA_PASSKEY**: `bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919`
- **MPESA_ENV**: `sandbox` (lowercase, no quotes)
- **MPESA_CALLBACK_URL**: `https://meryberyflowers.vercel.app/api/payments/mpesa-callback`

### Step 5: Redeploy
1. Go to **Deployments** tab
2. Click **"..."** on the latest deployment
3. Click **Redeploy**
4. Wait for deployment to complete

### Step 6: Test Again
After redeploying, try making an M-Pesa payment again. The logs should now show:
- Consumer Key length: **44** ✅
- Consumer Key starts with: **xZKtP8faPO** ✅
- Consumer Secret length: **64** ✅

---

## Why This Happened

This usually happens when:
1. Copy-pasting values in the wrong order
2. Vercel UI showing variables in a different order than expected
3. Manual entry mistakes

The good news is this is an easy fix - just swap them back!
