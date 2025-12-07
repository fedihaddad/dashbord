# 🔔 Push Notifications - Quick Start

## ✅ What I Created For You

### 1. **Frontend Service** (`services/notifications.ts`)
- Handles device registration for push notifications
- Gets Expo Push Token automatically
- Sends token to your backend server
- Sets up notification listeners
- Manages notification badges
- Handles notification taps (routes to correct page)

### 2. **Backend Server** (`backend/notification-server.js`)
- Receives device tokens from your app
- Stores tokens in `push_tokens.json`
- Sends push notifications via Expo Push Service
- Has API endpoints for Raspberry Pi to trigger notifications
- Auto-removes invalid tokens
- Handles different notification types (person detected, low moisture, pump status, etc.)

### 3. **Notifications Page** (`app/notifications.tsx`)
- Beautiful UI to manage notification settings
- Shows registration status
- Allows testing notifications
- Manages notification preferences
- Displays badge counts

### 4. **App Configuration** (Updated `app.json` & `package.json`)
- Added notification permissions for Android
- Configured notification channels
- Added required dependencies

---

## 🚀 How To Use

### Step 1: Install Dependencies
```powershell
.\install-notifications.ps1
```
OR manually:
```powershell
npx expo install expo-notifications expo-device
cd backend
npm install
```

### Step 2: Start Backend Server
```powershell
cd backend
node notification-server.js
```
You should see: `🚀 Backend server running on port 3000`

### Step 3: Update API URL
In `services/api.ts`, change:
```typescript
export const API_URL = 'http://192.168.YOUR.IP:3000'; // Your computer's IP
```

### Step 4: Build App For Your Phone
```powershell
# For Android
npx expo run:android

# For iOS
npx expo run:ios
```

### Step 5: Test!
1. Open app on your phone
2. Grant notification permission when asked
3. Go to Notifications screen (you'll need to add a button/link to navigate there)
4. Click "Send Test Notification"
5. You should receive a notification! 🎉

---

## 📱 How It Works

### When App Opens:
1. App requests notification permission
2. Gets unique Expo Push Token for your device
3. Sends token to backend server at `http://YOUR_IP:3000/api/notifications/register`
4. Backend saves your token

### When Raspberry Pi Detects Person:
1. Raspberry Pi sends HTTP POST to backend:
   ```
   POST http://YOUR_IP:3000/api/notifications
   { "event": "person_detected", "timestamp": "..." }
   ```
2. Backend formats notification:
   - Title: "🚨 Person Detected!"
   - Body: "Someone was detected near your plants"
3. Backend sends to Expo Push Service
4. Expo delivers to your phone
5. You receive notification with sound & vibration!
6. Tap notification → app opens camera page

### Notification Types:
- 🚨 **Person Detected** - High priority, vibrate
- 💧 **Low Soil Moisture** - High priority
- 🔄 **Pump On/Off** - Normal priority
- 🌡️ **High Temperature** - High priority
- ⚠️ **System Alerts** - Configurable

---

## 🔧 Integration with Raspberry Pi

Add this function to your Raspberry Pi code:

```python
import requests

BACKEND_URL = "http://YOUR_BACKEND_IP:3000"

def send_push_notification(event_type, data={}):
    """Send push notification to mobile app"""
    try:
        response = requests.post(
            f'{BACKEND_URL}/api/notifications',
            json={
                'event': event_type,
                'timestamp': datetime.utcnow().isoformat() + 'Z',
                'data': data
            },
            timeout=10
        )
        if response.status_code == 200:
            print(f"✅ Push notification sent: {event_type}")
        else:
            print(f"❌ Failed to send notification: {response.status_code}")
    except Exception as e:
        print(f"❌ Notification error: {e}")

# Use it when person is detected:
if person_detected:
    send_push_notification('person_detected', {
        'confidence': 0.95,
        'image_url': image_url
    })

# Use it for low moisture:
if soil_moisture < 30:
    send_push_notification('low_moisture', {
        'moisture': soil_moisture
    })

# Use it when pump turns on:
GPIO.output(PUMP_PIN, GPIO.HIGH)
send_push_notification('pump_on', {'timestamp': datetime.now()})
```

---

## 📍 Important Notes

### ⚠️ Physical Device Required
- Push notifications don't work in emulators
- You MUST test on a real Android or iOS device

### 🌐 Network Requirements
- **Development**: Phone and backend must be on same WiFi network
- **Production**: Deploy backend to cloud (Heroku, AWS, etc.)

### 🔐 Permissions
- App will ask for notification permission on first launch
- User can disable in phone settings anytime
- Check notification settings page to see status

### 📊 Monitoring
- Check backend console to see when notifications are sent
- Backend shows success/failure for each device
- Invalid tokens are automatically removed

---

## 🧪 Testing Checklist

- [ ] Backend server is running
- [ ] App is built and installed on phone (not emulator!)
- [ ] Notification permission granted
- [ ] Push token appears in backend logs
- [ ] Test notification from app works
- [ ] Test notification from backend works (curl or Postman)
- [ ] Raspberry Pi can trigger notifications
- [ ] Tapping notification opens correct app screen
- [ ] Notifications appear when app is closed
- [ ] Notifications appear when app is in background
- [ ] Badge count shows on app icon

---

## 🐛 Common Issues

### "No push token registered"
- Wait a few seconds after opening app
- Check console logs
- Restart app
- Check network connection

### "Notifications not received"
- Verify physical device (not emulator)
- Check notification permissions in phone settings
- Check backend is running
- Check API_URL is correct
- Try test notification from app first

### "Backend not reachable"
- Check IP address is correct
- Ensure phone and computer on same network
- Check firewall isn't blocking port 3000
- Try accessing `http://YOUR_IP:3000/health` in phone browser

---

## 📚 Files Created

1. `services/notifications.ts` - Frontend notification service
2. `backend/notification-server.js` - Backend push notification server  
3. `backend/package.json` - Backend dependencies
4. `app/notifications.tsx` - Notifications settings page
5. `NOTIFICATIONS_SETUP.md` - Detailed documentation
6. `install-notifications.ps1` - Installation script

---

## 🎯 Next Steps

1. Run the installation script
2. Start the backend server
3. Build app for your phone
4. Test notifications
5. Integrate with Raspberry Pi
6. Deploy to production when ready!

---

**Questions? Check the detailed guide in `NOTIFICATIONS_SETUP.md`**

**Ready to test? Run: `.\install-notifications.ps1`**
