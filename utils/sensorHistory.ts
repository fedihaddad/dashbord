import { SensorData } from '../types';

export interface SensorHistoryPoint {
    timestamp: Date;
    soilMoisture: number;
    temperature: number;
    humidity: number;
}

const MAX_HISTORY_POINTS = 50; // Keep last 50 readings
let sensorHistory: SensorHistoryPoint[] = [];

export function addSensorReading(data: SensorData) {
    const point: SensorHistoryPoint = {
        timestamp: new Date(),
        soilMoisture: data.soilHumidity.value,
        temperature: data.dht22.temperature,
        humidity: data.dht22.humidity,
    };

    sensorHistory.push(point);

    // Keep only last N points
    if (sensorHistory.length > MAX_HISTORY_POINTS) {
        sensorHistory = sensorHistory.slice(-MAX_HISTORY_POINTS);
    }
}

export function getSensorHistory(): SensorHistoryPoint[] {
    return [...sensorHistory];
}

export function clearSensorHistory() {
    sensorHistory = [];
}

// Get history for a specific metric
export function getMetricHistory(metric: 'soilMoisture' | 'temperature' | 'humidity') {
    return sensorHistory.map(point => ({
        value: point[metric],
        timestamp: point.timestamp,
    }));
}

