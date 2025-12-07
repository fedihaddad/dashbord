# 📱 Build Android APK with EAS

## Quick Commands

### 1. Install EAS CLI (if not already installed)
```powershell
npm install -g eas-cli
```

### 2. Login to Expo
```powershell
eas login
```

### 3. Configure EAS Build
```powershell
eas build:configure
```

### 4. Build APK for Android
```powershell
# Build APK (installable file for testing)
eas build --profile preview --platform android

# OR for production (Google Play Store)
eas build --profile production --platform android
```

---

## ✅ Step-by-Step Guide

### Step 1: Install EAS CLI
```powershell
npm install -g eas-cli
```

### Step 2: Login
```powershell
eas login
# Enter your Expo account email and password
```

### Step 3: Configure (First Time Only)
```powershell
eas build:configure
```
This creates `eas.json` with build configurations.

### Step 4: Build APK
```powershell
# For testing (APK file)
eas build --profile preview --platform android
```

**What happens:**
1. Code is uploaded to Expo servers
2. Build process starts (takes 5-15 minutes)
3. You get a download link for the APK
4. Download APK to your computer
5. Transfer to phone and install

### Step 5: Download & Install
1. **Download APK** from the link provided
2. **Transfer to phone** via USB or cloud storage
3. **Enable "Install from Unknown Sources"** in phone settings
4. **Install the APK**

---

## 📋 Your eas.json Configuration

Your `eas.json` already exists with this configuration:

```json
{
  "cli": {
    "version": ">= 13.5.1"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

---

## 🎯 Build Profiles Explained

### `preview` (Recommended for Testing)
```powershell
eas build --profile preview --platform android
```
- Creates APK file (easy to install)
- For internal testing
- No Google Play Store needed
- **Use this to test push notifications!**

### `production` (For Google Play Store)
```powershell
eas build --profile production --platform android
```
- Creates AAB (Android App Bundle)
- For publishing to Google Play Store
- Requires Google Play developer account ($25)

### `development` (For Development)
```powershell
eas build --profile development --platform android
```
- Includes dev tools
- Connects to Metro bundler
- For active development

---

## 🚀 Fastest Way to Test (Recommended)

```powershell
# 1. Login
eas login

# 2. Build preview APK
eas build --profile preview --platform android

# Wait 5-15 minutes...

# 3. Download APK from the link
# 4. Install on phone
# 5. Test push notifications!
```

---

## 📱 Installing APK on Phone

### Method 1: USB Transfer
1. Connect phone to computer via USB
2. Enable "File Transfer" mode
3. Copy APK to phone's Downloads folder
4. On phone, open file manager
5. Tap the APK file
6. Allow installation from unknown sources
7. Install

### Method 2: Cloud Storage
1. Upload APK to Google Drive / Dropbox
2. Open link on phone
3. Download APK
4. Install from Downloads

### Method 3: Direct Download
1. Get download link from EAS build
2. Open link on phone browser
3. Download and install

---

## ⚙️ Enable "Install from Unknown Sources"

### Android 8.0+:
1. Settings → Apps & notifications → Advanced → Special app access
2. Install unknown apps
3. Choose your browser/file manager
4. Enable "Allow from this source"

### Older Android:
1. Settings → Security
2. Enable "Unknown sources"

---

## 🔍 Check Build Status

```powershell
# View all builds
eas build:list

# View specific build
eas build:view [BUILD_ID]
```

---

## 🐛 Common Issues

### "Not logged in"
```powershell
eas login
```

### "Project not configured"
```powershell
eas build:configure
```

### Build fails
- Check `app.json` has valid package name
- Ensure all dependencies are installed
- Check build logs on Expo dashboard

### APK won't install
- Enable "Unknown sources" in phone settings
- Check if you have enough storage
- Try uninstalling old version first

---

## 📊 Build Progress

After running `eas build`, you'll see:
```
✔ Build started
- Build ID: [unique-id]
- Build link: https://expo.dev/accounts/[...]/builds/[...]

You can monitor build progress at:
https://expo.dev
```

---

## 🎉 After APK is Built

1. **Download** from the provided link
2. **Transfer** to your phone
3. **Install** the APK
4. **Open** the app
5. **Grant notification permissions**
6. **Test notifications** from the Notifications screen
7. **Test person detection** from Raspberry Pi
8. **Enjoy** receiving push notifications like Instagram!

---

## 💡 Tips

- First build takes longer (10-20 minutes)
- Subsequent builds are faster (5-10 minutes)
- Keep the terminal open during build
- You can close it - build continues on Expo servers
- Download link remains valid for 30 days
- Share APK with team members for testing

---

## 🔄 Rebuild When You Change Code

```powershell
eas build --profile preview --platform android
```

Every time you update your app code and want to test on phone, rebuild and install the new APK.

---

## 🆓 Free Tier Limits

Expo free tier includes:
- 30 builds per month
- Unlimited distribution
- All EAS features

Plenty for development and testing!

---

## Ready to Build?

```powershell
eas build --profile preview --platform android
```

That's it! 🚀
