# 🚀 Quick Deployment Steps

## Step 1: Push Backend to GitHub

```powershell
cd C:\Users\fedih\OneDrive\Bureau\dashbord

# Remove backend from .gitignore (already done ✅)

# Stage backend files
git add backend/
git add .gitignore
git add render.yaml
git add DEPLOYMENT_GUIDE.md
git add .env.example

# Commit
git commit -m "Add backend for Render deployment"

# Push to GitHub
git push origin main
```

## Step 2: Deploy to Render.com

1. Go to [render.com](https://render.com) and sign in with GitHub
2. Click **"New +"** → **"Web Service"**
3. Select repository: `fedihaddad/dashbord`
4. Render will auto-detect `render.yaml`
5. Click **"Create Web Service"**

## Step 3: Set Environment Variables in Render

In your Render dashboard, go to **Environment** and add:

```
JWT_SECRET=your-random-secret-here-use-the-command-below
DISCORD_CONTROL_WEBHOOK=https://discord.com/api/webhooks/1443175584292278284/e50Ln3w24Bqnpdo-OzcyMJAHtKLqBTsvpd9T-8CXCCUhXFu_1ApnmnuSGJZs1IzJ-mPs
```

**Generate JWT Secret:**
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

## Step 4: Update Raspberry Pi

SSH to your Raspberry Pi and edit `raspberry_pi_complete.py`:

```python
# Change line 27 from:
BACKEND_NOTIFICATION_URL = "http://192.168.100.181:3000/api/notifications"

# To your new Render URL:
BACKEND_NOTIFICATION_URL = "https://smart-irrigation-backend.onrender.com/api/notifications"
```

Restart the Pi service.

## Step 5: Rebuild Mobile APK

```powershell
# Your .env already has the Render URL configured ✅
# Just rebuild the APK
eas build --profile preview --platform android --clear-cache
```

## ✅ Done!

Your backend is now accessible from anywhere. Install the new APK on your phone and test!

**Your backend URL**: `https://smart-irrigation-backend.onrender.com`
