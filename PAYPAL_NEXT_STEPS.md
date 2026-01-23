# PayPal Setup - Next Steps (Step by Step)

Follow these steps to complete your PayPal integration setup.

## ✅ Step 1: Verify Your Credentials Are Saved

Your PayPal credentials have been added to `.env.local`. Verify they're there:

1. Open `.env.local` file in your project
2. You should see:
   ```env
   PAYPAL_CLIENT_ID=Aan59gMZSmWzjOiA0rw1GEykNCXMkqNYMueo1LYm7-P97kbN4MMksVdGNhMf6MZwNEpUPPhqopQ2tx69
   PAYPAL_CLIENT_SECRET=EF-A_wpyO6d7sfOI_f9NCGpmYx4aivdhiBMShEZZd9ScXD5JcgAqcDrQUMVrsuSZvSFKGn2090sUCKfS
   PAYPAL_ENV=sandbox
   ```

✅ **Check**: Are these values present? If yes, proceed to Step 2.

---

## ✅ Step 2: Generate NextAuth Secret

You need a secret key for NextAuth (authentication).

### Option A: Using Terminal (Recommended)
1. Open Terminal
2. Run this command:
   ```bash
   openssl rand -base64 32
   ```
3. Copy the output (it will look like: `aBc123XyZ789...`)

### Option B: Using Online Generator
1. Go to: https://generate-secret.vercel.app/32
2. Copy the generated secret

### Option C: Use Any Random String
- Any long random string works (at least 32 characters)

---

## ✅ Step 3: Add NextAuth Secret to .env.local

1. Open `.env.local` file
2. Find the line: `NEXTAUTH_SECRET=your_nextauth_secret_here`
3. Replace `your_nextauth_secret_here` with the secret you generated
4. Example:
   ```env
   NEXTAUTH_SECRET=aBc123XyZ789Def456Uvw012Ghi345Jkl678Mno901Pqr234Stu567
   ```
5. Save the file

✅ **Check**: Is `NEXTAUTH_SECRET` set to a random string? If yes, proceed to Step 4.

---

## ✅ Step 4: Restart Your Development Server

Environment variables are only loaded when the server starts.

1. **Stop your current server** (if running):
   - Press `Ctrl + C` in the terminal where `npm run dev` is running
   - Or close the terminal window

2. **Start the server again**:
   ```bash
   npm run dev
   ```

3. **Wait for server to start**:
   - You should see: `✓ Ready in X ms`
   - Server should be running on `http://localhost:3000` (or another port)

✅ **Check**: Is your server running? If yes, proceed to Step 5.

---

## ✅ Step 5: Test PayPal Integration

### 5.1 Add Items to Cart
1. Open your browser
2. Go to: `http://localhost:3000` (or your server URL)
3. Click on **"Products"** in the navigation
4. Click **"Add to Cart"** on any product
5. Click on **"Cart"** in the navigation
6. Verify items are in your cart

### 5.2 Go to Checkout
1. In the cart page, click **"Proceed to Checkout"**
2. You should see the checkout page with payment options

### 5.3 Select PayPal
1. Click on the **PayPal** payment option card
2. You should see a radio button selected (green border)
3. The PayPal card should be highlighted

### 5.4 Initiate Payment
1. Click the **"Pay"** button (bottom right)
2. You should see "Processing..." message
3. You should be redirected to PayPal Sandbox login page

### 5.5 Test Payment (PayPal Sandbox)
1. **If redirected to PayPal**:
   - Use a PayPal Sandbox test account
   - Or click "Continue as Guest" if available
   - Complete the payment
   - You'll be redirected back to your success page

2. **If you see an error**:
   - Check the error message
   - Verify your credentials in `.env.local`
   - Check server logs in terminal
   - See troubleshooting section below

✅ **Check**: Did you get redirected to PayPal? If yes, proceed to Step 6.

---

## ✅ Step 6: Complete Test Payment

### 6.1 Log In to PayPal Sandbox
1. On PayPal login page, you can:
   - Use a test account (if you created one)
   - Or use PayPal's test credentials
   - Or click "Continue as Guest"

### 6.2 Approve Payment
1. Review the payment amount
2. Click **"Pay Now"** or **"Approve"**
3. You should be redirected back to your app

### 6.3 Verify Success
1. You should see the success page
2. Order ID should be displayed
3. Payment should be confirmed

✅ **Check**: Did payment complete successfully? If yes, you're done! 🎉

---

## 🔧 Troubleshooting

### Issue: "PayPal credentials not configured"
**Solution**:
- Check `.env.local` has `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`
- Restart your dev server
- Verify no extra spaces in the values

### Issue: "Redirect not working"
**Solution**:
- Check `NEXTAUTH_URL` is set correctly
- For local: `http://localhost:3000`
- Verify the URL matches your server URL

### Issue: "Payment failed"
**Solution**:
- Check server logs for detailed error
- Verify PayPal Sandbox is accessible
- Try again (may be temporary API issue)

### Issue: Server won't start
**Solution**:
- Check for syntax errors in `.env.local`
- Ensure no quotes around values (unless needed)
- Check port is not in use

---

## 📋 Checklist

Before testing, verify:

- [ ] PayPal Client ID is in `.env.local`
- [ ] PayPal Client Secret is in `.env.local`
- [ ] `PAYPAL_ENV=sandbox` is set
- [ ] `NEXTAUTH_SECRET` is set to a random string
- [ ] `NEXTAUTH_URL` is set correctly
- [ ] Dev server has been restarted
- [ ] Server is running without errors

---

## 🎯 Quick Test Commands

Test if your server can read the credentials:

```bash
# Check if env vars are loaded (in Node.js)
node -e "require('dotenv').config({path:'.env.local'}); console.log('PayPal Client ID:', process.env.PAYPAL_CLIENT_ID ? 'Set ✓' : 'Not set ✗')"
```

---

## 📞 Need Help?

If you encounter issues:
1. Check server logs in terminal
2. Check browser console (F12)
3. Review error messages
4. See `API_TROUBLESHOOTING.md` for more help

---

## ✅ Success Indicators

You'll know it's working when:
- ✅ You can select PayPal payment method
- ✅ Clicking "Pay" redirects to PayPal
- ✅ PayPal login page loads
- ✅ After approval, you're redirected back
- ✅ Success page shows order confirmation

---

**Ready? Start with Step 1 above!** 🚀
