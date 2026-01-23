# Google OAuth Setup Guide

This guide will help you set up Google OAuth authentication for your Merybery Flowers application.

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a project"** → **"New Project"**
3. Enter project name: **"Merybery Flowers"** (or any name you prefer)
4. Click **"Create"**

## Step 2: Enable Google+ API

1. In your project, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google+ API"** or **"Google Identity"**
3. Click on it and click **"Enable"**

## Step 3: Configure OAuth Consent Screen

1. Go to **"APIs & Services"** → **"OAuth consent screen"**
2. Select **"External"** (unless you have a Google Workspace account)
3. Click **"Create"**
4. Fill in the required information:
   - **App name**: Merybery Flowers
   - **User support email**: Your email
   - **Developer contact information**: Your email
5. Click **"Save and Continue"**
6. On **"Scopes"** page, click **"Save and Continue"** (default scopes are fine)
7. On **"Test users"** page, add test users if needed, then click **"Save and Continue"**
8. Review and click **"Back to Dashboard"**

## Step 4: Create OAuth 2.0 Credentials

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. Select application type: **"Web application"**
4. Enter a name: **"Merybery Flowers Web Client"**
5. **Authorized JavaScript origins**:
   ```
   http://localhost:3001
   https://yourdomain.com
   ```
   (Replace `yourdomain.com` with your production domain)
6. **Authorized redirect URIs**:
   ```
   http://localhost:3001/api/auth/callback/google
   https://yourdomain.com/api/auth/callback/google
   ```
   (Replace `yourdomain.com` with your production domain)
7. Click **"Create"**
8. **Copy your Client ID and Client Secret** - you'll need these!

## Step 5: Add Credentials to Environment Variables

Add the following to your `.env.local` file:

```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

Replace the placeholders with your actual Client ID and Client Secret from Step 4.

## Step 6: Update Database Schema

Run the migration to add OAuth tables:

```bash
npx prisma migrate dev --name add_oauth_models
npx prisma generate
```

This will create the `Account`, `Session`, and `VerificationToken` tables needed for OAuth.

## Step 7: Test the Integration

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Go to `/login` or `/register`
3. Click **"Continue with Google"** or **"Sign up with Google"**
4. You should be redirected to Google's sign-in page
5. After signing in, you'll be redirected back to your app

## Troubleshooting

### Issue: "redirect_uri_mismatch" error

**Solution**: Make sure the redirect URI in your Google Cloud Console exactly matches:
- `http://localhost:3001/api/auth/callback/google` (for local development)
- `https://yourdomain.com/api/auth/callback/google` (for production)

### Issue: "Error 400: redirect_uri_mismatch"

**Solution**: 
1. Check your `NEXTAUTH_URL` in `.env.local` matches your actual URL
2. Verify the redirect URI in Google Cloud Console matches exactly
3. Make sure there are no trailing slashes

### Issue: User created but can't sign in

**Solution**: 
1. Check that the Prisma migration ran successfully
2. Verify the `Account` table exists in your database
3. Check server logs for any errors

### Issue: "Invalid client" error

**Solution**: 
1. Verify `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are correct in `.env.local`
2. Make sure you copied the entire Client ID and Secret (no extra spaces)
3. Restart your development server after updating `.env.local`

## Production Setup

For production:

1. Update OAuth consent screen to **"Production"** (requires verification)
2. Add your production domain to authorized origins and redirect URIs
3. Update `NEXTAUTH_URL` in production environment to your actual domain
4. Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in production environment

## Security Notes

- Never commit `.env.local` to version control
- Keep your Client Secret secure
- Use environment variables for all sensitive credentials
- Regularly rotate your OAuth credentials

## Support

For issues:
- Google Cloud Console: [https://console.cloud.google.com/](https://console.cloud.google.com/)
- NextAuth.js Docs: [https://next-auth.js.org/providers/google](https://next-auth.js.org/providers/google)
