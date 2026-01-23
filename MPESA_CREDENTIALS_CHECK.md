# M-Pesa Credentials Verification

## Credentials Comparison

### From Safaricom Developer Portal:
- **Consumer Key**: `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5cEAEAPPX`
- **Consumer Secret**: `ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa`
- **Short Code**: N/A (Sandbox uses default 174379)
- **Environment**: Sandbox

### From .env.local:
- **MPESA_CONSUMER_KEY**: `xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5cEAEAPPX` ✅ MATCHES
- **MPESA_CONSUMER_SECRET**: `ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa` ✅ MATCHES
- **MPESA_SHORTCODE**: `174379` ✅ CORRECT (Sandbox default)

## Status: ✅ Credentials Match

## Next Steps to Fix 400 Error:

1. **Restart Your Development Server**
   - Stop the server (Ctrl+C)
   - Start it again: `npm run dev`
   - Environment variables are only loaded when the server starts

2. **Verify Server is Reading Credentials**
   - Check server terminal logs when you try a payment
   - Look for: "Requesting M-Pesa access token:" with credential info
   - Should show: `hasKey: true`, `hasSecret: true`

3. **Check for Hidden Characters**
   - Make sure there are no spaces before/after the values
   - No quotes around the values
   - No special characters

4. **Test OAuth Endpoint Directly**
   You can test if credentials work by making a direct request:
   ```bash
   curl -X GET "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials" \
     -H "Authorization: Basic $(echo -n 'xZKtP8faPOOZWF1E7FnIQRcSLpva0iEAeS7XpPB5cEAEAPPX:ZuGz4rkvJaPoV2jlNbJ2hB5T6X8Kd739frGJZ5c4UndG8RVbo2g339flKjXsNDKa' | base64)"
   ```

## Common Issues:

1. **Server Not Restarted**: Most common issue - environment variables only load on server start
2. **Wrong Environment**: Make sure you're using Sandbox credentials (not Production)
3. **API Endpoint**: Using correct sandbox URL: `https://sandbox.safaricom.co.ke/oauth/v1/generate`

## If Still Failing:

Check server logs for the exact error response from M-Pesa API. The error should show:
- HTTP status code
- Error message from M-Pesa
- Response body details
