# 📱 Push Notifications Setup Guide

## 🎯 Complete Setup Instructions

### Step 1: Install Dependencies

```bash
# Install Expo packages
npx expo install expo-notifications expo-device

# Install backend dependencies
cd backend
npm install express cors axios
cd ..
```

### Step 2: Update app.json (Already Done ✅)
The `app.json` has been configured with notification settings.

### Step 3: Start Backend Server

```bash
cd backend
node notification-server.js
```

The backend server will:
- Run on port 3000
- Accept push token registrations
- Send notifications via Expo Push Service
- Store tokens in `push_tokens.json`

### Step 4: Configure Backend URL

Update `services/api.ts` to point to your backend server:

```typescript
export const API_URL = 'http://YOUR_BACKEND_IP:3000';
```

**Important:** 
- For development: Use your computer's local IP (e.g., `http://192.168.1.100:3000`)
- For production: Use your deployed backend URL

### Step 5: Build and Install App

#### For Android:

```bash
# Development build
npx expo run:android

# OR Production build with EAS
eas build --profile production --platform android
```

#### For iOS:

```bash
# Development build
npx expo run:ios

# OR Production build with EAS
eas build --profile production --platform ios
```

### Step 6: Test Notifications

1. **Open the app on your phone**
2. **Grant notification permissions** when prompted
3. **Go to Notifications page** (add link in your app navigation)
4. **Click "Send Test Notification"**
5. **You should receive a test notification!**

---

## 🔧 How It Works

### Frontend (React Native App)

1. **Registration** (`services/notifications.ts`):
   - Requests notification permissions
   - Gets Expo Push Token
   - Sends token to backend server
   - Stores token locally

2. **Listening** (`app/_layout.tsx`):
   - Sets up notification listeners
   - Handles taps on notifications
   - Routes to appropriate screens
   - Clears badge counts

3. **UI** (`app/notifications.tsx`):
   - Manages notification settings
   - Shows registration status
   - Sends test notifications

### Backend (Node.js Server)

1. **Token Management**:
   - Stores device tokens in `push_tokens.json`
   - Updates existing tokens
   - Removes invalid tokens

2. **Sending Notifications**:
   - Receives events from Raspberry Pi
   - Formats notification messages
   - Sends to Expo Push Service
   - Handles delivery receipts

3. **API Endpoints**:
   - `POST /api/notifications/register` - Register device token
   - `POST /api/notifications` - Send notification from Raspberry Pi
   - `POST /api/notifications/test` - Send test notification
   - `GET /api/notifications/devices` - List registered devices

### Raspberry Pi Integration

Update your Raspberry Pi code to send notifications:

```python
import requests

# Send notification
def send_notification(event_type, data={}):
    try:
        response = requests.post(
            'http://YOUR_BACKEND_IP:3000/api/notifications',
            json={
                'event': event_type,
                'timestamp': datetime.utcnow().isoformat() + 'Z',
                'data': data
            },
            timeout=10
        )
        print(f"✅ Notification sent: {response.status_code}")
    except Exception as e:
        print(f"❌ Notification error: {e}")

# Example usage
send_notification('person_detected', {'confidence': 0.95})
send_notification('low_moisture', {'moisture': 25})
send_notification('pump_on', {'duration': 300})
```

---

## 🎨 Notification Types

### 1. Person Detection 🚨
- **Title:** "🚨 Person Detected!"
- **Body:** "Someone was detected near your plants"
- **Priority:** High
- **Sound:** Default
- **Vibration:** Yes

### 2. Low Moisture 💧
- **Title:** "💧 Low Soil Moisture"
- **Body:** "Your plants need watering"
- **Priority:** High

### 3. Pump Status 🔄
- **Title:** "💧 Pump Activated" / "✅ Pump Stopped"
- **Body:** Status message
- **Priority:** Normal

### 4. High Temperature 🌡️
- **Title:** "🌡️ High Temperature Alert"
- **Body:** Current temperature
- **Priority:** High

---

## 🧪 Testing

### Test Notification from App:
1. Open app
2. Go to Notifications page
3. Click "Send Test Notification"

### Test from Backend:
```bash
curl -X POST http://localhost:3000/api/notifications/test
```

### Test from Raspberry Pi:
```python
import requests
requests.post('http://YOUR_BACKEND_IP:3000/api/notifications', json={
    'event': 'person_detected',
    'timestamp': '2024-12-02T10:00:00Z'
})
```

---

## 🐛 Troubleshooting

### Notifications Not Received:

1. **Check Permissions:**
   - Go to Phone Settings → Apps → Smart Irrigation → Notifications
   - Ensure all notification types are enabled

2. **Check Token Registration:**
   ```bash
   curl http://YOUR_BACKEND_IP:3000/api/notifications/devices
   ```

3. **Check Backend Logs:**
   - Look for token registration messages
   - Check for send errors

4. **Physical Device Required:**
   - Push notifications don't work in emulators
   - Must use real Android/iOS device

5. **Network Connection:**
   - Phone and backend must be on same network (development)
   - Or use ngrok/deployed backend (production)

### Token Not Registering:

1. Reinstall the app
2. Grant permissions when prompted
3. Check backend is running
4. Check API_URL is correct

### Notifications Delayed:

- This is normal for Expo Push Notifications
- Delivery can take 1-30 seconds
- For instant delivery, use native push (FCM/APNS)

---

## 🚀 Production Deployment

### Deploy Backend:
- Use Heroku, AWS, DigitalOcean, or Render
- Set up HTTPS
- Use environment variables for configuration
- Consider database for token storage

### App Store/Play Store:
- Build production APK/IPA with EAS
- Configure push notification certificates (iOS)
- Set up Firebase Cloud Messaging (Android - optional)
- Submit for review

---

## 📊 Analytics & Monitoring

Track notification metrics:
- Delivery success rate
- Open rate
- Token invalidation rate
- Response time

---

## 🔐 Security

1. **Protect Tokens:**
   - Don't commit `push_tokens.json` to git
   - Add to `.gitignore`

2. **Authentication:**
   - Add API authentication
   - Verify Raspberry Pi requests

3. **Rate Limiting:**
   - Prevent notification spam
   - Max 1 notification per event type per minute

---

## 📚 Resources

- [Expo Push Notifications](https://docs.expo.dev/push-notifications/overview/)
- [Expo Notification API](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Push Notification Tool](https://expo.dev/notifications)

---

## ✅ Checklist

- [ ] Install dependencies (`expo-notifications`, `expo-device`)
- [ ] Update `app.json` with notification config
- [ ] Create `services/notifications.ts`
- [ ] Create backend server `notification-server.js`
- [ ] Update API_URL to backend server
- [ ] Start backend server
- [ ] Build app for physical device
- [ ] Grant notification permissions
- [ ] Test notification from app
- [ ] Test notification from backend
- [ ] Integrate with Raspberry Pi
- [ ] Deploy backend to production
- [ ] Test on multiple devices

---

**Need Help?** Check the console logs for detailed error messages!
