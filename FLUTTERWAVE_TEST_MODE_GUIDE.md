# How to Enable Test Mode in Flutterwave Dashboard

## ✅ Your Current Configuration (Already Set for Test Mode)

Your `.env.local` file shows you're using **test keys**:
- `FLUTTERWAVE_PUBLIC_KEY=FLWPUBK_TEST-...` ✅ (TEST = Test Mode)
- `FLUTTERWAVE_SECRET_KEY=FLWSECK_TEST-...` ✅ (TEST = Test Mode)
- `FLUTTERWAVE_ENV=sandbox` ✅

**Your code is already configured for test mode!**

## How to Verify Test Mode in Flutterwave Dashboard

### Step 1: Log in to Flutterwave Dashboard

1. Go to: https://dashboard.flutterwave.com/
2. Log in with your Flutterwave account

### Step 2: Check the Mode Toggle

1. Look at the **top-right corner** of the dashboard
2. You should see a toggle or switch that says:
   - **"Test Mode"** or **"Sandbox"** (for testing)
   - **"Live Mode"** or **"Production"** (for real transactions)

3. **Make sure it's set to "Test Mode" or "Sandbox"**

### Step 3: Verify API Keys Section

1. Go to **Settings** → **API Keys**
2. You should see two sections:
   - **Test Keys** (for testing)
   - **Live Keys** (for production)

3. **Make sure you're viewing "Test Keys"** (not Live Keys)

4. Your keys should match what's in your `.env.local`:
   - Public Key should start with: `FLWPUBK_TEST-...`
   - Secret Key should start with: `FLWSECK_TEST-...`

### Step 4: Check Transactions View

1. Go to **Transactions** → **All Transactions**
2. Look for a filter or toggle that says:
   - **"Test Transactions"** or **"Sandbox Transactions"**
   - **"Live Transactions"** or **"Production Transactions"**

3. **Make sure you're viewing "Test Transactions"**

## How to Switch to Test Mode (If Not Already Enabled)

### Option 1: Mode Toggle (Top Right)

1. Look for a toggle/switch in the top-right corner
2. Click it to switch between:
   - **Test Mode** ← Use this for testing
   - **Live Mode** ← Only use for production

### Option 2: Settings → Environment

1. Go to **Settings** → **General** or **Settings** → **Environment**
2. Look for **"Environment"** or **"Mode"** setting
3. Select **"Test"** or **"Sandbox"**
4. Save changes

### Option 3: API Keys Section

1. Go to **Settings** → **API Keys**
2. Make sure you're viewing **"Test Keys"** (not Live Keys)
3. Copy the Test Keys to your `.env.local` file

## How to Verify Test Mode is Working

### Method 1: Check Your API Keys

Your keys should start with:
- ✅ `FLWPUBK_TEST-...` = Test Mode
- ✅ `FLWSECK_TEST-...` = Test Mode
- ❌ `FLWPUBK-...` (no TEST) = Live Mode
- ❌ `FLWSECK-...` (no TEST) = Live Mode

### Method 2: Make a Test Transaction

1. Make a test M-Pesa payment
2. Check your server logs - you should see:
   ```
   === FLUTTERWAVE M-PESA REQUEST ===
   Endpoint: https://api.flutterwave.com/v3/charges?type=mpesa
   ```

3. The transaction should appear in **"Test Transactions"** section

### Method 3: Check Transaction in Dashboard

1. After making a payment, go to **Transactions** → **All Transactions**
2. Look for your transaction
3. If it's in test mode, it might show:
   - A "Test" badge or label
   - Different styling/color
   - In a separate "Test" section

## Common Issues

### Issue 1: Can't See Test Transactions

**Solution:**
- Make sure you're viewing "Test Transactions" (not Live)
- Check the filter/toggle in the Transactions page
- Refresh the page

### Issue 2: Using Live Keys by Mistake

**Solution:**
- Go to Settings → API Keys
- Make sure you're copying from "Test Keys" section
- Update your `.env.local` with test keys
- Restart your development server

### Issue 3: Dashboard Shows Live Mode

**Solution:**
- Look for the mode toggle in top-right corner
- Switch to "Test Mode" or "Sandbox"
- Refresh the page

## Quick Checklist

- [ ] Dashboard is set to "Test Mode" or "Sandbox"
- [ ] API Keys start with `FLWPUBK_TEST-` and `FLWSECK_TEST-`
- [ ] `.env.local` has test keys (not live keys)
- [ ] Viewing "Test Transactions" in dashboard
- [ ] `FLUTTERWAVE_ENV=sandbox` in `.env.local`

## Your Current Status

✅ **You're already in test mode!**

Your configuration shows:
- Test Public Key: `FLWPUBK_TEST-...`
- Test Secret Key: `FLWSECK_TEST-...`
- Environment: `sandbox`

Just make sure the **Flutterwave Dashboard** is also set to "Test Mode" when viewing transactions.

## Need Help?

If you still can't see transactions:
1. Check that you're viewing "Test Transactions" (not Live)
2. Verify your API keys match what's in the dashboard
3. Make sure the mode toggle is set to "Test" in the dashboard
4. Try refreshing the dashboard page
