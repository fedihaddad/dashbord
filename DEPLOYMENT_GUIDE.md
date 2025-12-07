# 🚀 Backend Deployment Guide - Render.com

This guide will help you deploy your Smart Irrigation backend to Render.com so your mobile app can access it from anywhere.

## 📋 Prerequisites

1. GitHub account (your repo: `fedihaddad/dashbord`)
2. Render.com account (free tier available)
3. Your Discord webhook URL (if you want Discord notifications)

## 🔧 Step 1: Prepare Your Repository

### Remove backend from .gitignore

Your backend is currently in `.gitignore`, but we need it in Git for deployment.

1. Open `.gitignore` in your project root
2. Remove or comment out the line: `backend/`
3. Save the file

### Move Discord secrets to environment variables

The file `backend/pi/raspberry_pi_complete.py` has hardcoded Discord tokens. These should stay on your Raspberry Pi only (not deployed to Render).

**No action needed** - This file is only for Raspberry Pi. Render will only run `server.js`.

### Commit and push backend to GitHub

```powershell
cd C:\Users\fedih\OneDrive\Bureau\dashbord

# Check status
git status

# Add backend files
git add backend/
git add .gitignore
git add render.yaml

# Commit
git commit -m "Add backend for Render deployment"

# Push to GitHub
git push origin main
```

## ☁️ Step 2: Deploy to Render.com

### Create Render Account

1. Go to [render.com](https://render.com)
2. Sign up with your GitHub account
3. Authorize Render to access your repositories

### Create New Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository: `fedihaddad/dashbord`
3. Render will detect `render.yaml` automatically

### Configure Service

Render will auto-configure from `render.yaml`, but verify these settings:

- **Name**: `smart-irrigation-backend`
- **Environment**: `Docker`
- **Branch**: `main`
- **Plan**: `Free`
- **Dockerfile Path**: `backend/Dockerfile`

### Set Environment Variables

Click **"Environment"** and add these variables:

| Key | Value | Description |
|-----|-------|-------------|
| `PORT` | `3000` | Server port (auto-set by Render) |
| `NODE_ENV` | `production` | Production mode |
| `JWT_SECRET` | `your-random-secret-here` | **IMPORTANT**: Generate a strong secret |
| `DISCORD_CONTROL_WEBHOOK` | `https://discord.com/api/webhooks/...` | Your Discord webhook URL (optional) |

**Generate JWT Secret:**
```powershell
# Generate a random secret in PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### Deploy

1. Click **"Create Web Service"**
2. Wait 5-10 minutes for the first build
3. Once deployed, you'll get a URL like: `https://smart-irrigation-backend.onrender.com`

## 📱 Step 3: Update Mobile App Configuration

Update your app to use the deployed backend:

### Option A: Environment Variable (Recommended)

Create `.env` in project root:

```env
EXPO_PUBLIC_API_URL=https://smart-irrigation-backend.onrender.com/api
```

### Option B: Direct Update

Edit `constants/config.ts`:

```typescript
BASE_URL: 'https://smart-irrigation-backend.onrender.com/api',
```

## 🔄 Step 4: Update Raspberry Pi Configuration

Update your Raspberry Pi to send data to the deployed backend:

### Edit on Raspberry Pi

```bash
ssh pi@your-raspberry-pi-ip
cd /path/to/your/raspberry_pi_complete.py

# Edit the file
nano raspberry_pi_complete.py
```

### Update backend URL

Find line 27 and change:

```python
# OLD
BACKEND_NOTIFICATION_URL = "http://192.168.100.181:3000/api/notifications"

# NEW
BACKEND_NOTIFICATION_URL = "https://smart-irrigation-backend.onrender.com/api/notifications"
```

Save and restart the Pi service.

## 🧪 Step 5: Test Deployment

### Test from browser

```
https://smart-irrigation-backend.onrender.com/api/sensors
```

Should return sensor data or empty array.

### Test from mobile app

1. Rebuild your APK with the new API URL:
   ```powershell
   eas build --profile preview --platform android --clear-cache
   ```

2. Install the new APK on your phone
3. Open the app - it should now connect to the deployed backend
4. Check notifications work when Raspberry Pi detects a person

## 📊 Monitoring & Maintenance

### View Logs

1. Go to your Render dashboard
2. Click on your service
3. Click **"Logs"** tab to see real-time logs

### Free Tier Limitations

- **Sleep after 15 min inactivity**: First request after sleep takes ~30 seconds
- **750 hours/month**: Enough for testing, may sleep during inactive periods
- **No custom domain**: Use Render's subdomain

### Prevent Sleep (Upgrade to Paid)

Render's free tier sleeps after 15 minutes. To keep it awake:
- Upgrade to paid tier ($7/month)
- Or use a service like [cron-job.org](https://cron-job.org) to ping every 14 minutes

## 🔒 Security Checklist

- ✅ JWT_SECRET is set to a strong random value
- ✅ No hardcoded passwords in code
- ✅ Discord webhook stored in environment variables
- ✅ backend/pi/ folder not deployed (Render only uses server.js)
- ✅ HTTPS enabled automatically by Render

## 🆘 Troubleshooting

### Build Failed

- Check Render logs for errors
- Verify `backend/Dockerfile` exists
- Ensure `package.json` and `requirements.txt` are correct

### App Can't Connect

- Verify the URL in `constants/config.ts` matches your Render URL
- Check if service is sleeping (first request slow)
- Test URL directly in browser

### 502 Bad Gateway

- Service is starting up (wait 30 seconds)
- Check Render logs for startup errors
- Verify all environment variables are set

### Push Notifications Not Working

- Check `DISCORD_CONTROL_WEBHOOK` is set correctly in Render
- Verify Raspberry Pi is using the new Render URL
- Check Render logs when Pi sends notification

## 🎉 Success!

Your backend is now deployed and accessible from anywhere! Your mobile app can connect from any network, not just your home WiFi.

**Your deployed URL**: `https://smart-irrigation-backend.onrender.com`

## Next Steps

- Add your Render URL to your app's welcome screen
- Set up monitoring alerts in Render
- Configure Raspberry Pi to use the deployed backend
- Test notifications from anywhere in the world!
