# Supplier Registration with Google OAuth - Complete Flow

## How It Works

### For Email/Password Registration:
1. User selects "Supplier" role
2. Fills out registration form
3. Account created with SUPPLIER role
4. Redirects to `/supplier/onboard`

### For Google OAuth Registration:
1. User selects "Supplier" role
2. Clicks "Sign up with Google"
3. Role stored in `sessionStorage` as `registrationRole`
4. User signs in with Google
5. OAuth callback redirects to `/auth/callback`
6. `/auth/callback` page:
   - Checks `sessionStorage` for `registrationRole`
   - Calls `/api/auth/set-role` to update user role to SUPPLIER
   - Clears `sessionStorage`
   - Redirects to `/supplier/onboard`
7. User completes supplier profile
8. Supplier profile created

## Files Involved

### 1. `/app/register/page.tsx`
- Stores role in `sessionStorage` before Google sign-in
- Sets `callbackUrl: '/auth/callback'` for Google OAuth

### 2. `/app/auth/callback/page.tsx`
- Handles post-OAuth role assignment
- Checks `sessionStorage` for `registrationRole`
- Updates user role via API
- Redirects to supplier onboarding if role is SUPPLIER

### 3. `/app/api/auth/set-role/route.ts`
- API endpoint to update user role
- Requires authentication
- Validates role (CUSTOMER or SUPPLIER)

### 4. `/app/api/suppliers/route.ts`
- Creates supplier profile
- Ensures user role is SUPPLIER (updates if needed)
- Works for both OAuth and email/password users

## Testing the Flow

### Test Supplier Registration with Google OAuth:

1. Go to: http://localhost:3000/register
2. Select "Supplier" role
3. Click "Sign up with Google"
4. Complete Google sign-in
5. Should redirect to `/supplier/onboard`
6. Fill out supplier profile form
7. Submit
8. Should see success message and redirect

### Test Customer Registration with Google OAuth:

1. Go to: http://localhost:3000/register
2. Select "Buyer" role (default)
3. Click "Sign up with Google"
4. Complete Google sign-in
5. Should redirect to home page (`/`)

## Important Notes

- **Login page** uses `callbackUrl: '/'` (not `/auth/callback`) because logged-in users are already registered
- **Registration page** uses `callbackUrl: '/auth/callback'` to handle role assignment
- Role is stored in `sessionStorage` which persists across redirects
- `sessionStorage` is cleared after role assignment to prevent reuse

## Troubleshooting

### Issue: User signs up as Supplier but role is still CUSTOMER

**Check:**
1. Browser console for errors
2. Network tab - is `/api/auth/set-role` being called?
3. Server logs - any errors in `/api/auth/set-role`?

**Fix:**
- Make sure `sessionStorage` is not being cleared prematurely
- Verify user is authenticated when calling `/api/auth/set-role`

### Issue: User not redirected to supplier onboarding

**Check:**
1. Is `/auth/callback` page loading?
2. Is `registrationRole` in `sessionStorage`?
3. Browser console for errors

**Fix:**
- Clear browser cache
- Check that `callbackUrl: '/auth/callback'` is set in register page

### Issue: Supplier profile creation fails

**Check:**
1. Is user role set to SUPPLIER?
2. Does user already have a supplier profile?
3. Server logs for errors

**Fix:**
- Verify `/api/suppliers` endpoint is working
- Check database for existing supplier profile
