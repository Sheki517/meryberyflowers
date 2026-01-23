# API Troubleshooting Guide

## Common Issues and Solutions

### Issue: API is Unresponsive/Slow

#### 1. M-Pesa API Timeout Issues

**Symptoms:**
- Payment requests hang or timeout
- "ECONNABORTED" errors
- Slow response times

**Solutions:**

**A. Check Network Connection**
```bash
# Test M-Pesa API connectivity
curl -I https://sandbox.safaricom.co.ke/oauth/v1/generate
```

**B. Increase Timeout (Already Implemented)**
- Timeout is set to 30 seconds
- Retry logic is implemented (2 retries)

**C. Check M-Pesa Service Status**
- Visit: https://developer.safaricom.co.ke/
- Check for service announcements
- Verify Sandbox is operational

**D. Use ngrok for Local Development (Callbacks)**
```bash
# Install ngrok
npm install -g ngrok

# Expose localhost
ngrok http 3000

# Update NEXTAUTH_URL with ngrok URL
NEXTAUTH_URL=https://your-ngrok-url.ngrok.io
```

#### 2. PayPal API Issues

**Symptoms:**
- PayPal orders not creating
- Redirect not working
- Timeout errors

**Solutions:**

**A. Verify Credentials**
```env
PAYPAL_CLIENT_ID=your_client_id
PAYPAL_CLIENT_SECRET=your_client_secret
PAYPAL_ENV=sandbox
```

**B. Check PayPal Sandbox Status**
- Visit: https://www.paypal.com/signin?returnUri=https%3A%2F%2Fdeveloper.paypal.com%2F
- Check developer dashboard for issues

**C. Test PayPal API Directly**
```bash
# Test PayPal OAuth
curl -X POST https://api.sandbox.paypal.com/v1/oauth2/token \
  -H "Accept: application/json" \
  -H "Accept-Language: en_US" \
  -u "CLIENT_ID:SECRET" \
  -d "grant_type=client_credentials"
```

#### 3. General API Unresponsiveness

**Check Server Logs:**
```bash
# Check Next.js server logs
# Look for errors in terminal where you ran npm run dev
```

**Check Database Connection:**
```bash
# Test database
npm run db:seed
```

**Restart Development Server:**
```bash
# Stop server (Ctrl+C)
# Restart
npm run dev
```

### Issue: Payment Callbacks Not Received

**For M-Pesa:**
1. Ensure `NEXTAUTH_URL` is publicly accessible
2. Use ngrok for local development
3. Check callback endpoint: `/api/payments/mpesa-callback`
4. Verify callback URL in M-Pesa request matches your server

**For PayPal:**
1. Check return URLs in PayPal app settings
2. Verify webhook endpoints are configured
3. Check PayPal developer dashboard for webhook events

### Issue: CORS Errors

**Solution:**
- Next.js API routes handle CORS automatically
- If issues persist, check `next.config.ts`

### Issue: Environment Variables Not Loading

**Solution:**
1. Ensure `.env.local` exists in project root
2. Restart dev server after changing env vars
3. Check variable names match exactly (case-sensitive)

```bash
# Verify env vars are loaded
node -e "console.log(process.env.MPESA_CONSUMER_KEY)"
```

### Quick Diagnostic Commands

```bash
# 1. Check if server is running
curl http://localhost:3000/api/products

# 2. Test database connection
npm run db:seed

# 3. Check environment variables
cat .env.local

# 4. Check for port conflicts
lsof -i :3000

# 5. Restart everything
# Stop server, then:
npm run dev
```

### Performance Optimization

**For Slow APIs:**

1. **Add Caching** (if appropriate)
2. **Implement Request Queuing**
3. **Use Background Jobs** for non-critical operations
4. **Monitor API Response Times**

### Getting Help

**M-Pesa Support:**
- Email: support@safaricom.co.ke
- Portal: https://developer.safaricom.co.ke/support

**PayPal Support:**
- Developer Support: https://developer.paypal.com/support
- Status Page: https://www.paypal-status.com/

**Next.js Issues:**
- Check Next.js logs in terminal
- Review browser console for client-side errors
- Check Network tab in browser DevTools

### Monitoring

**Check API Health:**
```bash
# Test products API
curl http://localhost:3000/api/products

# Test suppliers API  
curl http://localhost:3000/api/suppliers

# Test payment API (requires auth)
curl -X POST http://localhost:3000/api/payments \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

### Common Error Codes

- **504 Gateway Timeout**: External API (M-Pesa/PayPal) not responding
- **503 Service Unavailable**: Service down or unreachable
- **500 Internal Server Error**: Check server logs
- **401 Unauthorized**: Check credentials
- **400 Bad Request**: Check request payload
