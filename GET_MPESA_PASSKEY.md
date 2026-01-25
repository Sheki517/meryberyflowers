# How to Get Your M-Pesa Daraja Passkey

## Step-by-Step Guide

### Step 1: Login to Safaricom Developer Portal

1. Go to: **https://developer.safaricom.co.ke/**
2. Click **"Log In"** (top right corner)
3. Enter your email and password
4. Click **"Sign In"**

---

### Step 2: Navigate to Your App

1. Once logged in, you'll see the dashboard
2. Click **"My Apps"** in the top navigation menu
3. You'll see a list of your applications
4. Find and click on **"meryberyflowers"** (or your app name)

---

### Step 3: Access App Keys/Passkey

You have **two ways** to find your Passkey:

#### **Method 1: App Keys Section (Recommended)**

1. In your app dashboard, look for tabs or sections:
   - **"App Keys"** tab
   - **"Keys"** tab  
   - **"Credentials"** section
   - **"API Credentials"** section

2. Click on **"App Keys"** or **"Keys"**

3. You'll see:
   - **Consumer Key** (you already have this)
   - **Consumer Secret** (you already have this)
   - **Passkey** ← This is what you need!

4. The Passkey will look like a long string of characters, for example:
   ```
   bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
   ```

5. Click the **copy icon** (📋) next to the Passkey to copy it

#### **Method 2: App Settings/Configuration**

1. In your app dashboard, look for:
   - **"Settings"** tab
   - **"Configuration"** tab
   - **"App Details"** section

2. Scroll down to find **"Passkey"** or **"Initiator Password"**

3. Copy the Passkey value

---

### Step 4: If You Can't Find Passkey

If you don't see a Passkey section:

#### **Option A: Check App Type**
- Make sure your app has **"M-Pesa Express (STK Push)"** enabled
- Go to **"APIs"** or **"Products"** section
- Ensure **"M-PESA EXPRESS Sandbox"** is enabled

#### **Option B: Generate New Keys**
1. Go to **"App Keys"** section
2. Look for **"Generate Keys"** or **"Regenerate"** button
3. This will generate new Consumer Key, Secret, and Passkey
4. **Note:** If you regenerate, you'll need to update all credentials

#### **Option C: Use Default Sandbox Passkey**
For **sandbox/testing**, you can use this default passkey:
```
bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919
```

**⚠️ Important:** This default passkey only works in sandbox mode. For production, you MUST get your unique passkey from the dashboard.

---

### Step 5: Save Your Passkey

Once you have your Passkey:

1. **Copy it** (click the copy icon or select and copy)
2. **Save it securely** - you'll need it for:
   - Adding to Vercel environment variables
   - Adding to `.env.local` for local testing
   - Production setup later

---

## Visual Guide

### Where to Look in Dashboard:

```
Safaricom Developer Portal
├── Dashboard
├── My Apps
│   └── meryberyflowers
│       ├── Overview
│       ├── App Keys ← Look here!
│       │   ├── Consumer Key: xZKtP8faPOOZ...
│       │   ├── Consumer Secret: ZuGz4rkvJa...
│       │   └── Passkey: bfb279f9aa9bdbcf... ← COPY THIS!
│       ├── APIs
│       ├── Settings
│       └── Transactions
```

---

## Quick Checklist

- [ ] Logged into Safaricom Developer Portal
- [ ] Navigated to "My Apps"
- [ ] Selected "meryberyflowers" app
- [ ] Found "App Keys" or "Keys" section
- [ ] Located Passkey
- [ ] Copied Passkey
- [ ] Saved Passkey securely

---

## What to Do After Getting Passkey

### For Vercel (Production):
1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add: `MPESA_PASSKEY` = `[Your Passkey]`
3. Redeploy your application

### For Local Testing:
1. Open `.env.local` file
2. Update: `MPESA_PASSKEY="[Your Passkey]"`
3. Restart your development server

---

## Troubleshooting

### "I don't see App Keys section"
- Try refreshing the page
- Check if you're in the correct app
- Look for "Credentials" or "API Keys" instead

### "Passkey field is empty"
- Your app might need to generate keys
- Click "Generate Keys" or "Regenerate" button
- Wait a few seconds for keys to generate

### "I regenerated keys but lost old ones"
- If you regenerate, you MUST update all credentials everywhere
- Old keys will stop working immediately
- Update Vercel environment variables with new values

---

## Need Help?

If you still can't find your Passkey:
1. Check Safaricom Developer Portal documentation
2. Contact Safaricom Developer Support
3. Use the default sandbox passkey for testing (see Step 4, Option C)

---

**Remember:** Keep your Passkey secure and never share it publicly! 🔐
