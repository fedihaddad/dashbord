import { AUTOMATION_RULES, SENSOR_THRESHOLDS } from '../constants/config';
import type { SensorData, WeatherForecast, AutomationDecision } from '../types';

// Determine if watering should be allowed based on sensor data and weather
export const shouldAllowWatering = (
    sensorData: SensorData,
    weatherForecast: WeatherForecast,
    lastWateringTime?: Date
): AutomationDecision => {
    const factors = {
        soilHumidity: false,
        rainPrediction: false,
        lastWatering: false,
    };

    let canWater = true;
    const reasons: string[] = [];

    // Check soil humidity
    if (sensorData.soilHumidity.value >= AUTOMATION_RULES.SOIL_HUMIDITY_THRESHOLD) {
        canWater = false;
        reasons.push(`Soil humidity is ${sensorData.soilHumidity.value}% (threshold: ${AUTOMATION_RULES.SOIL_HUMIDITY_THRESHOLD}%)`);
    } else {
        factors.soilHumidity = true;
    }

    // Check rain prediction
    if (weatherForecast.rainProbability >= AUTOMATION_RULES.RAIN_PROBABILITY_THRESHOLD) {
        canWater = false;
        reasons.push(`Rain predicted with ${Math.round(weatherForecast.rainProbability)}% probability`);
    } else {
        factors.rainPrediction = true;
    }

    // Check last watering time
    if (lastWateringTime) {
        const hoursSinceLastWatering = (Date.now() - lastWateringTime.getTime()) / (1000 * 60 * 60);
        if (hoursSinceLastWatering < AUTOMATION_RULES.MIN_WATERING_INTERVAL) {
            canWater = false;
            const hoursRemaining = Math.ceil(AUTOMATION_RULES.MIN_WATERING_INTERVAL - hoursSinceLastWatering);
            reasons.push(`Last watered ${Math.floor(hoursSinceLastWatering)} hours ago. Wait ${hoursRemaining} more hours.`);
        } else {
            factors.lastWatering = true;
        }
    } else {
        factors.lastWatering = true;
    }

    const reason = canWater
        ? 'All conditions met. Safe to water.'
        : reasons.join(' • ');

    return {
        canWater,
        reason,
        factors,
    };
};

// Get recommendation message based on sensor data
export const getSensorRecommendation = (sensorData: SensorData): string => {
    const { soilHumidity, dht22 } = sensorData;

    if (soilHumidity.value < SENSOR_THRESHOLDS.SOIL_HUMIDITY.MIN) {
        return '🚨 Critical: Soil is very dry! Water immediately.';
    }

    if (soilHumidity.value < SENSOR_THRESHOLDS.SOIL_HUMIDITY.OPTIMAL_MIN) {
        return '⚠️ Warning: Soil humidity is low. Consider watering soon.';
    }

    if (soilHumidity.value > SENSOR_THRESHOLDS.SOIL_HUMIDITY.MAX) {
        return '💧 Soil is too wet. Do not water.';
    }

    if (dht22.temperature > SENSOR_THRESHOLDS.TEMPERATURE.MAX) {
        return '🌡️ High temperature detected. Monitor plants closely.';
    }

    if (dht22.temperature < SENSOR_THRESHOLDS.TEMPERATURE.MIN) {
        return '❄️ Low temperature. Protect plants from cold.';
    }

    return '✅ All sensors reading normal. Conditions are good.';
};
