# Google OAuth Setup - Step by Step Guide

Follow these steps exactly to set up Google OAuth for your Merybery Flowers application.

---

## Step 1: Go to Google Cloud Console

1. Open your web browser
2. Go to: **https://console.cloud.google.com/**
3. Sign in with your Google account (or create one if you don't have one)

---

## Step 2: Create a New Project

1. At the top of the page, click on the **project dropdown** (it might say "Select a project" or show a project name)
2. Click **"New Project"** button
3. Enter project name: **"Merybery Flowers"** (or any name you like)
4. Click **"Create"** button
5. Wait a few seconds for the project to be created
6. Select your new project from the dropdown at the top

---

## Step 3: Enable Google+ API

1. In the left sidebar, click **"APIs & Services"**
2. Click **"Library"** (or "Enabled APIs and services")
3. In the search box at the top, type: **"Google+ API"** or **"Google Identity"**
4. Click on **"Google+ API"** or **"Identity Toolkit API"** from the results
5. Click the blue **"Enable"** button
6. Wait for it to enable (you'll see a checkmark when done)

---

## Step 4: Configure OAuth Consent Screen

1. In the left sidebar, click **"APIs & Services"**
2. Click **"OAuth consent screen"**
3. You'll see a form. Fill it out:

   **User Type:**
   - Select **"External"** (unless you have a Google Workspace account)
   - Click **"Create"**

   **App Information:**
   - **App name**: `Merybery Flowers`
   - **User support email**: Select your email from dropdown
   - **App logo**: (Optional - you can skip this)
   - Click **"Save and Continue"**

   **Scopes:**
   - Don't change anything here
   - Click **"Save and Continue"**

   **Test users:**
   - (Optional - you can skip this for now)
   - Click **"Save and Continue"**

   **Summary:**
   - Review your settings
   - Click **"Back to Dashboard"**

---

## Step 5: Create OAuth 2.0 Credentials

1. In the left sidebar, click **"APIs & Services"**
2. Click **"Credentials"**
3. At the top, click **"+ CREATE CREDENTIALS"** button
4. Select **"OAuth client ID"** from the dropdown

   **If you see a warning about OAuth consent screen:**
   - Click **"Configure Consent Screen"** and complete Step 4 first
   - Then come back to this step

5. **Application type**: Select **"Web application"**

6. **Name**: Enter `Merybery Flowers Web Client`

7. **Authorized JavaScript origins**:
   - Click **"+ ADD URI"**
   - Enter: `http://localhost:3001`
   - Click **"+ ADD URI"** again
   - Enter: `https://yourdomain.com` (replace with your actual domain when you deploy)
   
   **Example:**
   ```
   http://localhost:3001
   https://meryberyflowers.com
   ```

8. **Authorized redirect URIs**:
   - Click **"+ ADD URI"**
   - Enter: `http://localhost:3001/api/auth/callback/google`
   - Click **"+ ADD URI"** again
   - Enter: `https://yourdomain.com/api/auth/callback/google` (replace with your actual domain)
   
   **Example:**
   ```
   http://localhost:3001/api/auth/callback/google
   https://meryberyflowers.com/api/auth/callback/google
   ```

9. Click **"CREATE"** button

10. **IMPORTANT**: A popup will appear with your credentials:
    - **Client ID**: Copy this (looks like: `123456789-abcdefghijklmnop.apps.googleusercontent.com`)
    - **Client Secret**: Copy this (looks like: `GOCSPX-abcdefghijklmnopqrstuvwxyz`)
    - **⚠️ SAVE THESE NOW** - you won't be able to see the secret again!

11. Click **"OK"** to close the popup

---

## Step 6: Add Credentials to Your Project

1. Open your project folder in your code editor
2. Open the file: **`.env.local`**
3. Find the section that says:
   ```env
   # Google OAuth Configuration
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   ```

4. Replace the placeholders:
   ```env
   GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
   ```
   (Use your actual Client ID and Client Secret from Step 5)

5. **Save the file**

---

## Step 7: Update Database (Already Done!)

The database migration has already been run. If you need to run it again:

```bash
npx prisma migrate dev
npx prisma generate
```

---

## Step 8: Restart Your Server

1. Stop your development server (press `Ctrl+C` in the terminal)
2. Start it again:
   ```bash
   npm run dev
   ```

---

## Step 9: Test Google OAuth

1. Open your browser
2. Go to: **http://localhost:3001/login**
3. You should see a button: **"Continue with Google"**
4. Click it
5. You should be redirected to Google's sign-in page
6. Sign in with your Google account
7. You'll be asked to allow access (first time only)
8. Click **"Allow"**
9. You should be redirected back to your app, now logged in!

---

## Troubleshooting

### Problem: "redirect_uri_mismatch" error

**Solution:**
1. Go back to Google Cloud Console → Credentials
2. Click on your OAuth client
3. Make sure the redirect URI is exactly: `http://localhost:3001/api/auth/callback/google`
4. No trailing slashes, no typos
5. Click "Save"
6. Wait a few minutes for changes to propagate
7. Try again

### Problem: "Error 400: redirect_uri_mismatch"

**Solution:**
- Check your `.env.local` file - make sure `NEXTAUTH_URL` is set to `http://localhost:3001`
- Verify the redirect URI in Google Console matches exactly
- Make sure there are no extra spaces in your credentials

### Problem: "Invalid client" error

**Solution:**
- Double-check your `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local`
- Make sure you copied the entire strings (no spaces, no line breaks)
- Restart your server after updating `.env.local`

### Problem: Button doesn't appear or doesn't work

**Solution:**
- Check browser console for errors (F12 → Console tab)
- Verify your server is running on port 3001
- Check server logs for any error messages
- Make sure you restarted the server after adding credentials

---

## Quick Checklist

Before testing, make sure:

- [ ] Google Cloud project created
- [ ] Google+ API enabled
- [ ] OAuth consent screen configured
- [ ] OAuth client ID created
- [ ] Redirect URI added: `http://localhost:3001/api/auth/callback/google`
- [ ] Client ID and Secret added to `.env.local`
- [ ] Server restarted
- [ ] Database migration run (already done)

---

## For Production (Later)

When you're ready to deploy:

1. Update OAuth consent screen to **"Production"** (requires verification)
2. Add your production domain to:
   - Authorized JavaScript origins: `https://yourdomain.com`
   - Authorized redirect URIs: `https://yourdomain.com/api/auth/callback/google`
3. Update `.env.local` in production with production credentials
4. Update `NEXTAUTH_URL` to your production domain

---

## Need Help?

- **Google Cloud Console**: https://console.cloud.google.com/
- **NextAuth.js Docs**: https://next-auth.js.org/providers/google
- **Check your server logs** for detailed error messages

---

## Summary

1. ✅ Create Google Cloud project
2. ✅ Enable Google+ API
3. ✅ Configure OAuth consent screen
4. ✅ Create OAuth client ID
5. ✅ Add redirect URI: `http://localhost:3001/api/auth/callback/google`
6. ✅ Copy Client ID and Secret
7. ✅ Add to `.env.local`
8. ✅ Restart server
9. ✅ Test at `/login`

That's it! You should now be able to sign in with Google! 🎉
