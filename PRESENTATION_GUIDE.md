# 🎥 Presentation Guide for Data Show

## Quick Start (5 Steps)

### Step 1: Start Backend
```powershell
cd C:\Users\fedih\OneDrive\Bureau\dashbord\backend
node server.js
```

### Step 2: Start Frontend
```powershell
cd C:\Users\fedih\OneDrive\Bureau\dashbord
npx expo start --web
```

### Step 3: Open Presentation Mode
**Option A - Direct Browser:**
1. Browser will open automatically at `http://localhost:8081`
2. Press **F12** to close developer console
3. Press **F11** for fullscreen
4. Done! ✅

**Option B - Clean Presentation Window:**
1. Open `presentation.html` in your browser
2. Click "Fullscreen" button or press F11
3. Done! ✅

### Step 4: Connect Data Show/Projector
- Windows Key + P
- Select "Duplicate" or "Extend"
- Make sure browser is on the projected screen

### Step 5: Navigate Your App
Use these features to impress your class:

#### 🏠 Dashboard (Home)
- Show real-time sensor data
- Temperature, humidity, soil moisture
- Beautiful animations and cards

#### 💧 Control (Pump)
- Manual pump control (ON/OFF)
- Schedule irrigation
- Show pump status

#### 🌤️ Weather
- Real-time weather data
- Location-based forecasts
- Beautiful weather cards

#### 📸 Scan (AI Detection)
- Upload plant image
- AI disease detection
- Show confidence scores

#### 📹 Camera (Live Feed)
- Raspberry Pi camera stream
- Person detection
- Detection settings

#### 🤖 Assistant (Chatbot)
- Ask questions about irrigation
- Show AI responses
- Context-aware suggestions

#### 📊 Analytics
- Show graphs and statistics
- Water usage history
- Sensor trends

#### 🔔 Notifications
- Person detection alerts
- System notifications
- Push notification settings

---

## 🎯 Presentation Tips

### Before Class:
1. ✅ Test all features work
2. ✅ Prepare demo data (take some plant photos)
3. ✅ Check backend is running
4. ✅ Test camera stream works
5. ✅ Close unnecessary apps/windows

### During Presentation:
1. 🎤 Start with dashboard overview
2. 📱 Show mobile-first design
3. 🤖 Demonstrate AI plant detection
4. 📹 Show live camera feed
5. 💬 Use assistant to answer questions
6. 📊 Show analytics and graphs
7. 🔔 Demonstrate notifications

### Keyboard Shortcuts:
- **F11** - Toggle fullscreen
- **F12** - Toggle developer tools (hide it!)
- **Ctrl + Shift + R** - Refresh without cache
- **Ctrl + 0** - Reset zoom level

---

## 🎬 Demo Script Suggestion

### 1. Introduction (2 min)
> "This is a Smart Irrigation System with IoT sensors, AI detection, and mobile control."

Show: Dashboard with live data

### 2. Core Features (3 min)
> "Monitor soil moisture, temperature, and humidity in real-time."

Show: Navigate through all sensor cards

### 3. Pump Control (2 min)
> "Control water pump manually or schedule automatic irrigation."

Show: Turn pump ON/OFF, create schedule

### 4. AI Plant Detection (3 min)
> "Upload plant photos and AI detects diseases with 95% accuracy."

Show: Upload image, show detection result

### 5. Camera & Security (2 min)
> "Live camera feed with person detection for security."

Show: Camera page, detection settings

### 6. Assistant (2 min)
> "AI chatbot answers questions about plant care and irrigation."

Show: Ask a question, show response

### 7. Analytics (1 min)
> "Track water usage and sensor history over time."

Show: Graphs and statistics

### 8. Conclusion (1 min)
> "Modern, scalable, AI-powered irrigation system."

Show: Back to dashboard

---

## 🔧 Troubleshooting

### Console Still Showing?
- Press **F12** twice to fully close
- Or restart browser in incognito mode (**Ctrl + Shift + N**)

### App Not Loading?
1. Check backend is running on port 3000
2. Check frontend is running on port 8081
3. Refresh page (**Ctrl + Shift + R**)

### Camera Not Working?
- Make sure Raspberry Pi is connected
- Check camera URL in `camera.tsx`
- Show static screenshot as backup

### Small Text on Projector?
- Press **Ctrl + Plus** to zoom in
- Or increase browser zoom to 125-150%

---

## 📱 Backup: Use Phone + Screen Mirroring

If web doesn't work well:

1. Build APK with: `eas build --profile preview --platform android`
2. Install on your phone
3. Use **Vysor** or **scrcpy** to mirror phone to PC
4. Project phone screen to data show

Download Vysor: https://www.vysor.io/
Download scrcpy: https://github.com/Genymobile/scrcpy

---

## 🎉 You're Ready!

Your presentation will look professional without any console or developer tools showing!

**Good luck with your presentation! 🚀**
