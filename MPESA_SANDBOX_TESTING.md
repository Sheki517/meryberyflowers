# M-Pesa Daraja Sandbox Testing - Does It Send Real Prompts?

## ✅ YES - Sandbox Sends Real Prompts!

**M-Pesa Daraja sandbox DOES send actual STK Push prompts to real Safaricom phone numbers.**

Unlike some test environments that simulate responses, the Daraja sandbox:
- ✅ **Sends real prompts** to your phone
- ✅ **Requires real M-Pesa PIN** entry
- ✅ **Processes the transaction** (but uses test money, not real money)
- ✅ **Sends real callbacks** to your webhook URL

---

## 📱 How Sandbox Testing Works

### Step 1: Use a Real Safaricom Phone Number
- **Must be:** A real Safaricom number registered with M-Pesa
- **Format:** `254XXXXXXXXX` (12 digits)
- **Example:** `254722478371` (your number)
- **You must have access to this phone** to see the prompt

### Step 2: Initiate Payment
When you click "Pay with M-Pesa" and enter your phone number:
1. Your app calls M-Pesa Daraja API
2. M-Pesa sends an **actual STK Push** to your phone
3. Your phone receives a **real M-Pesa prompt** like:
   ```
   ┌─────────────────────────────┐
   │ M-Pesa Payment Request      │
   │                             │
   │ Amount: KES 34.98           │
   │ To: Merybery Flowers        │
   │                             │
   │ Enter your M-Pesa PIN:      │
   │ [____]                      │
   │                             │
   │ [Cancel]  [OK]              │
   └─────────────────────────────┘
   ```

### Step 3: Enter PIN
- Enter your **real M-Pesa PIN** on your phone
- Click **OK** to confirm

### Step 4: Transaction Completes
- M-Pesa processes the transaction (using test/sandbox funds)
- Your webhook receives a callback with the result
- Payment status updates in your app

---

## ⚠️ Important Requirements

### 1. Phone Number Must Be:
- ✅ Registered with M-Pesa
- ✅ Active and able to receive prompts
- ✅ Format: `254XXXXXXXXX` (no spaces, no + sign)
- ✅ You must have physical access to the phone

### 2. M-Pesa Account Must:
- ✅ Be active
- ✅ Have M-Pesa PIN set up
- ⚠️ **In sandbox, balance doesn't matter** (uses test funds)

### 3. Network Requirements:
- ✅ Phone must have network connectivity (Safaricom network)
- ✅ Phone must be able to receive M-Pesa prompts

---

## 🔍 Why You Might Not See a Prompt

### Common Reasons:

1. **Wrong Phone Number Format**
   - ❌ `+254722478371` (has + sign)
   - ❌ `0722478371` (missing country code)
   - ❌ `254 722 478 371` (has spaces)
   - ✅ `254722478371` (correct)

2. **Phone Not Registered with M-Pesa**
   - Phone must be registered with M-Pesa service
   - Check by dialing `*234#` on your phone

3. **API Error (400, 401, etc.)**
   - If credentials are wrong, prompt won't be sent
   - Check server logs for errors
   - Fix the credentials issue first

4. **Network Issues**
   - Phone must be on Safaricom network
   - Must have signal/data connectivity

5. **Sandbox Limitations**
   - Some test numbers may not work
   - Use your own Safaricom number for best results

---

## 🧪 Testing Checklist

Before testing, verify:

- [ ] Credentials are correct in Vercel (not swapped!)
- [ ] Phone number format is correct: `254XXXXXXXXX`
- [ ] Phone is registered with M-Pesa
- [ ] Phone has network connectivity
- [ ] You have access to the phone to see the prompt
- [ ] M-Pesa PIN is set up

---

## 📊 What Happens After You Enter PIN

1. **M-Pesa processes the transaction**
   - In sandbox: Uses test funds (no real money deducted)
   - Transaction appears in M-Pesa history (as test transaction)

2. **Webhook callback sent**
   - M-Pesa sends callback to: `https://meryberyflowers.vercel.app/api/payments/mpesa-callback`
   - Your server receives transaction result
   - Payment status updates to `COMPLETED` or `FAILED`

3. **Order status updates**
   - Order status changes to `PAID`
   - Payment record shows `COMPLETED`
   - User sees success page

---

## 🚨 Troubleshooting

### "I entered my phone number but no prompt appeared"

**Check:**
1. Server logs - Did the API call succeed?
2. Phone number format - Is it `254XXXXXXXXX`?
3. Phone registration - Is it registered with M-Pesa?
4. Network - Does phone have Safaricom signal?

**If API call succeeded but no prompt:**
- Wait 10-30 seconds (sometimes there's a delay)
- Check phone signal strength
- Try a different Safaricom number

### "I see the prompt but payment fails"

**Check:**
1. Did you enter the correct M-Pesa PIN?
2. Check server logs for callback errors
3. Verify webhook URL is accessible
4. Check if callback is being received

### "Payment shows pending forever"

**This usually means:**
- Webhook callback wasn't received
- Check Vercel function logs for callback
- Verify callback URL is correct
- Check if callback endpoint is working

---

## 💡 Pro Tips

1. **Use Your Own Number**: Best results come from using your own Safaricom number
2. **Check Logs First**: Always check server logs before assuming prompt wasn't sent
3. **Test in Small Amounts**: Use small test amounts (KES 1-10) for testing
4. **Monitor Webhooks**: Watch Vercel function logs to see when callbacks arrive
5. **Keep Phone Nearby**: Have your phone ready when testing payments

---

## 🎯 Summary

**YES, sandbox sends real prompts!** 

- Use a real Safaricom number (`254XXXXXXXXX`)
- You'll receive a real M-Pesa prompt on your phone
- Enter your real M-Pesa PIN
- Transaction processes (using test funds)
- Webhook callback updates payment status

The sandbox is designed to give you a **realistic testing experience** with actual phone prompts, so you can test the full payment flow before going to production.
