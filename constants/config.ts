// API Configuration
export const API_CONFIG = {
    // Base URL for your IoT backend (update this when you have a real backend)
    // During local testing we default to localhost so the app talks to your local server.
    // If you're running on a physical device, set EXPO_PUBLIC_API_URL to
    // 'http://<YOUR_PC_IP>:3000/api' or edit this value accordingly.
    // Examples:
    //  - iOS simulator / web: 'http://localhost:3000/api'
    //  - Android emulator (AVD): 'http://10.0.2.2:3000/api'
    //  - Physical device on same LAN: 'http://192.168.1.42:3000/api'
    // Local development default (use EXPO_PUBLIC_API_URL to override)
    // Production Render backend (commented out for local testing)
    // BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'https://backendmobile-hgb1.onrender.com/api',
    BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api',

    // Endpoints
    ENDPOINTS: {
        SENSORS: '/sensors',
        PUMP: '/pump',
        PUMP_STATUS: '/pump/status',
        SCHEDULE_PUMP: '/pump/schedule',
    },

    // Refresh intervals (in milliseconds)
    REFRESH_INTERVALS: {
        SENSORS: 5000, // 5 seconds
        PUMP_STATUS: 3000, // 3 seconds
        WEATHER: 1800000, // 30 minutes
    },
};

// Weather API Configuration
export const WEATHER_CONFIG = {
    // Get your free API key from: https://openweathermap.org/api
    API_KEY: 'b0df1f25bb1f8d99367ddcf4ed906239',
    BASE_URL: 'https://api.openweathermap.org/data/2.5',

    // Default location (update with farmer's location)
    DEFAULT_LOCATION: {
        lat: 36.8065, // Example: Tunis, Tunisia
        lon: 10.1815,
    },
};

// Sensor Thresholds
export const SENSOR_THRESHOLDS = {
    SOIL_HUMIDITY: {
        MIN: 20, // Below this: very dry
        OPTIMAL_MIN: 40,
        OPTIMAL_MAX: 60,
        MAX: 80, // Above this: too wet
    },
    TEMPERATURE: {
        MIN: 10, // Below this: too cold
        OPTIMAL_MIN: 20,
        OPTIMAL_MAX: 30,
        MAX: 40, // Above this: too hot
    },
    AIR_HUMIDITY: {
        MIN: 30,
        OPTIMAL_MIN: 50,
        OPTIMAL_MAX: 70,
        MAX: 90,
    },
};

// Automation Rules
export const AUTOMATION_RULES = {
    // Don't water if rain probability is above this percentage
    RAIN_PROBABILITY_THRESHOLD: 50,

    // Don't water if soil humidity is above this percentage
    SOIL_HUMIDITY_THRESHOLD: 60,

    // Minimum time between watering sessions (in hours)
    MIN_WATERING_INTERVAL: 6,
};
