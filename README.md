# 🌱 Smart Irrigation - IoT Mobile App

A React Native mobile application built with **Expo SDK 54** for monitoring IoT sensors and controlling irrigation systems with smart weather-based automation.

## ✨ Features

### 📊 Dashboard
- **Real-time Sensor Monitoring**
  - Soil humidity sensor display with status indicators
  - DHT22 temperature and air humidity readings
  - Auto-refresh every 5 seconds
  - Pull-to-refresh support
  - Smart recommendations based on sensor data

### 💧 Water Pump Control
- **Manual Control**
  - Start/Stop water pump with confirmation dialogs
  - Real-time pump status indicator
  - Pump statistics (runtime, last started/stopped)
  
- **Smart Automation**
  - Automatic watering prevention when rain is predicted
  - Soil humidity threshold checks
  - Manual override capability with warnings
  - Time-based watering intervals

### 🌤️ Weather Forecast
- **24-Hour Forecast**
  - Hourly weather predictions
  - Rain probability indicators
  - Temperature and humidity forecast
  - Smart irrigation recommendations
  - Weather condition icons

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo Go app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) | [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Weather API (Optional):**
   - Sign up for a free API key at [OpenWeatherMap](https://openweathermap.org/api)
   - Open `constants/config.ts`
   - Replace `YOUR_API_KEY_HERE` with your actual API key
   - Update the default location coordinates if needed

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Scan the QR code:**
   - Open Expo Go app on your phone
   - Scan the QR code displayed in the terminal
   - The app will load on your device

## 📱 How to Use

### First Launch
1. Scan the QR code with Expo Go app
2. The app will load with mock sensor data (since no backend is connected yet)
3. Navigate between tabs: Dashboard, Control, and Weather

### Dashboard Tab
- View real-time sensor readings
- Check soil humidity, temperature, and air humidity
- See smart recommendations based on current conditions
- Pull down to refresh data manually

### Control Tab
- Use the large button to start/stop the water pump
- Review automation warnings before watering
- Override automation rules if needed (with confirmation)
- View pump statistics and history

### Weather Tab
- Check 24-hour weather forecast
- See rain probability for each hour
- Get smart irrigation advice based on weather
- Pull down to refresh weather data

## 🔧 Configuration

### API Endpoints
Edit `constants/config.ts` to configure your IoT backend:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://your-backend-url.com/api',
  ENDPOINTS: {
    SENSORS: '/sensors',
    PUMP: '/pump',
    PUMP_STATUS: '/pump/status',
  },
};
```

### Sensor Thresholds
Adjust sensor thresholds in `constants/config.ts`:

```typescript
export const SENSOR_THRESHOLDS = {
  SOIL_HUMIDITY: {
    MIN: 20,
    OPTIMAL_MIN: 40,
    OPTIMAL_MAX: 60,
    MAX: 80,
  },
  // ... more thresholds
};
```

### Automation Rules
Customize automation behavior in `constants/config.ts`:

```typescript
export const AUTOMATION_RULES = {
  RAIN_PROBABILITY_THRESHOLD: 50, // Don't water if rain > 50%
  SOIL_HUMIDITY_THRESHOLD: 60,    // Don't water if soil > 60%
  MIN_WATERING_INTERVAL: 6,       // Hours between watering
};
```

## 🏗️ Project Structure

```
dashbord/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation
│   │   ├── index.tsx      # Dashboard screen
│   │   ├── control.tsx    # Water control screen
│   │   └── weather.tsx    # Weather forecast screen
│   └── _layout.tsx        # Root layout
├── components/            # Reusable UI components
│   ├── SensorCard.tsx     # Sensor display card
│   ├── WaterPumpControl.tsx # Pump control button
│   └── WeatherCard.tsx    # Weather forecast card
├── services/              # API and business logic
│   ├── api.ts            # IoT backend API
│   ├── weather.ts        # Weather API integration
│   └── automation.ts     # Smart automation logic
├── constants/            # Configuration and theme
│   ├── config.ts         # App configuration
│   └── theme.ts          # Design system
├── types/                # TypeScript types
│   └── index.ts          # Type definitions
└── package.json          # Dependencies
```

## 🎨 Design Features

- **Modern Dark Theme** with vibrant gradients
- **Smooth Animations** for better UX
- **Status Indicators** with color-coded alerts
- **Pull-to-Refresh** on all screens
- **Confirmation Dialogs** for critical actions
- **Responsive Layout** for different screen sizes

## 🔌 Backend Integration

Currently, the app uses **mock data** for testing. To connect to a real IoT backend:

1. **Implement your backend API** with these endpoints:
   - `GET /api/sensors` - Returns sensor data
   - `GET /api/pump/status` - Returns pump status
   - `POST /api/pump` - Controls pump (start/stop)

2. **Update API configuration** in `constants/config.ts`

3. **Expected API Response Formats:**

```typescript
// GET /api/sensors
{
  "success": true,
  "data": {
    "soilHumidity": {
      "value": 45,
      "timestamp": "2024-11-23T18:00:00Z",
      "status": "normal"
    },
    "dht22": {
      "temperature": 25,
      "humidity": 60,
      "timestamp": "2024-11-23T18:00:00Z",
      "status": "normal"
    }
  }
}

// POST /api/pump
{
  "success": true,
  "data": {
    "isRunning": true,
    "lastStarted": "2024-11-23T18:00:00Z",
    "totalRuntime": 120
  }
}
```

## 🌐 Weather API Setup

1. Get a free API key from [OpenWeatherMap](https://openweathermap.org/api)
2. Open `constants/config.ts`
3. Replace `YOUR_API_KEY_HERE` with your key
4. Update location coordinates for your farm

## 📦 Dependencies

- **expo** - React Native framework
- **expo-router** - File-based navigation
- **axios** - HTTP client for API calls
- **expo-linear-gradient** - Beautiful gradients
- **@expo/vector-icons** - Icon library
- **react-native-reanimated** - Smooth animations

## 🐛 Troubleshooting

### App won't load
- Make sure Expo Go is installed on your phone
- Check that your phone and computer are on the same WiFi network
- Try restarting the Expo server with `npm start`

### Mock data not showing
- This is normal! The app uses mock data when no backend is connected
- To connect a real backend, update `constants/config.ts`

### Weather not loading
- Add your OpenWeatherMap API key in `constants/config.ts`
- Check your internet connection
- The app will use mock weather data if the API fails

## 📄 License

MIT License - feel free to use this project for your IoT irrigation system!

## 🤝 Contributing

This is a custom IoT project. Feel free to adapt it to your specific needs!

---

**Built with ❤️ using Expo SDK 54 and React Native**
