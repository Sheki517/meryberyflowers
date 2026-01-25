# Quick Reference: Vercel Environment Variables for M-Pesa Daraja

## Copy-Paste Ready Values

Go to: **Vercel Dashboard → meryberyflowers → Settings → Environment Variables**

Add these 6 variables (one by one):

---

### 1. MPESA_CONSUMER_KEY
```
xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX
```

### 2. MPESA_CONSUMER_SECRET
```
ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa
```

### 3. MPESA_SHORTCODE
```
174379
```

### 4. MPESA_PASSKEY
```
bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
```

### 5. MPESA_ENV
```
sandbox
```

### 6. MPESA_CALLBACK_URL
```
https://meryberyflowers.vercel.app/api/payments/mpesa-callback
```

---

## Step-by-Step Instructions

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/dashboard
   - Click on **"meryberyflowers"** project

2. **Navigate to Environment Variables**
   - Click **"Settings"** tab (top navigation)
   - Click **"Environment Variables"** in left sidebar

3. **Add Each Variable**
   - Click **"Add New"** button
   - **Key:** `MPESA_CONSUMER_KEY`
   - **Value:** `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5CEAEAPpX`
   - **Environment:** Select all (Production, Preview, Development)
   - Click **"Save"**
   - Repeat for each variable above

4. **Verify All 6 Variables Are Added**
   - Scroll through the list
   - Make sure all 6 MPESA_* variables are present

5. **Redeploy**
   - Go to **"Deployments"** tab
   - Click **"..."** on latest deployment
   - Click **"Redeploy"**
   - Or push a new commit to trigger auto-deploy

---

## After Adding Variables

✅ Wait for redeployment to complete  
✅ Test M-Pesa payment on: https://meryberyflowers.vercel.app  
✅ Use test phone: `254708374149`  
✅ Check Vercel Function Logs if payment fails  

---

## Quick Checklist

- [ ] MPESA_CONSUMER_KEY added
- [ ] MPESA_CONSUMER_SECRET added
- [ ] MPESA_SHORTCODE added
- [ ] MPESA_PASSKEY added
- [ ] MPESA_ENV added
- [ ] MPESA_CALLBACK_URL added
- [ ] All variables set for all environments
- [ ] Application redeployed
- [ ] Tested payment flow

---

**That's it! Once you add these and redeploy, M-Pesa payments should work on Vercel.** 🚀
