// Sensor Data Types
export interface SoilHumiditySensor {
    value: number; // Percentage (0-100)
    timestamp: Date;
    status: 'normal' | 'low' | 'high';
}

export interface DHT22Sensor {
    temperature: number; // Celsius
    humidity: number; // Percentage (0-100)
    timestamp: Date;
    status: 'normal' | 'warning' | 'critical';
}

export interface SensorData {
    soilHumidity: SoilHumiditySensor;
    dht22: DHT22Sensor;
}

// Water Pump Types
export interface PumpStatus {
    isRunning: boolean;
    lastStarted?: Date;
    lastStopped?: Date;
    totalRuntime: number; // Total runtime in minutes
    waterUsage?: number; // Liters
}

export interface PumpControlRequest {
    action: 'start' | 'stop';
    manual: boolean; // true if manually controlled, false if automated
}

// Weather Types
export interface WeatherHourly {
    time: Date;
    temperature: number;
    humidity: number;
    rainProbability: number; // Percentage (0-100)
    weatherCondition: string;
    icon: string;
}

export interface WeatherForecast {
    hourly: WeatherHourly[];
    willRain: boolean;
    rainProbability: number;
    recommendation: 'safe_to_water' | 'wait_for_rain' | 'check_later';
}

// API Response Types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    timestamp: Date;
}

// Notification (from devices / discord)
export interface NotificationItem {
    id: string;
    event: string;
    timestamp: string; // ISO string
    camera?: string;
    image_url?: string;
    raw?: any;
}

// Automation Types
export interface AutomationDecision {
    canWater: boolean;
    reason: string;
    factors: {
        soilHumidity: boolean;
        rainPrediction: boolean;
        lastWatering: boolean;
    };
}
