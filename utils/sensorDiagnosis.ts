import { SensorData } from '../types';

export type SensorStatus = 'healthy' | 'warning' | 'critical' | 'offline';

export interface SensorDiagnosis {
    status: SensorStatus;
    message: string;
    recommendation?: string;
}

export interface DiagnosisResult {
    soil: SensorDiagnosis;
    temperature: SensorDiagnosis;
    humidity: SensorDiagnosis;
    global: SensorDiagnosis & { recommendations: string[] };
}

const THRESHOLDS = {
    SOIL: {
        CRITICAL_LOW: 20,
        WARNING_LOW: 30,
        OPTIMAL_MIN: 40,
        OPTIMAL_MAX: 60,
        WARNING_HIGH: 70,
        CRITICAL_HIGH: 80,
    },
    TEMPERATURE: {
        CRITICAL_LOW: 10,
        WARNING_LOW: 15,
        OPTIMAL_MIN: 20,
        OPTIMAL_MAX: 30,
        WARNING_HIGH: 35,
        CRITICAL_HIGH: 40,
    },
    HUMIDITY: {
        CRITICAL_LOW: 30,
        WARNING_LOW: 40,
        OPTIMAL_MIN: 50,
        OPTIMAL_MAX: 70,
        WARNING_HIGH: 80,
        CRITICAL_HIGH: 90,
    },
};

function diagnoseSoil(value: number): SensorDiagnosis {
    if (value < THRESHOLDS.SOIL.CRITICAL_LOW) {
        return {
            status: 'critical',
            message: 'Soil is critically dry. Immediate watering required.',
            recommendation: 'Start irrigation within the next hour to prevent crop stress.',
        };
    }
    if (value < THRESHOLDS.SOIL.WARNING_LOW) {
        return {
            status: 'warning',
            message: 'Soil moisture is getting low.',
            recommendation: 'Plan to water within the next 4-6 hours.',
        };
    }
    if (value >= THRESHOLDS.SOIL.CRITICAL_HIGH) {
        return {
            status: 'critical',
            message: 'Soil is oversaturated. Risk of root rot.',
            recommendation: 'Stop all irrigation and ensure proper drainage.',
        };
    }
    if (value >= THRESHOLDS.SOIL.WARNING_HIGH) {
        return {
            status: 'warning',
            message: 'Soil moisture is quite high.',
            recommendation: 'Delay next watering and monitor closely.',
        };
    }
    return {
        status: 'healthy',
        message: 'Soil moisture is optimal for healthy growth.',
        recommendation: 'Maintain current irrigation schedule.',
    };
}

function diagnoseTemperature(value: number): SensorDiagnosis {
    if (value < THRESHOLDS.TEMPERATURE.CRITICAL_LOW) {
        return {
            status: 'critical',
            message: 'Temperature is critically low. Frost risk.',
            recommendation: 'Activate frost protection measures immediately.',
        };
    }
    if (value < THRESHOLDS.TEMPERATURE.WARNING_LOW) {
        return {
            status: 'warning',
            message: 'Temperature is below optimal range.',
            recommendation: 'Monitor for frost conditions and protect sensitive plants.',
        };
    }
    if (value >= THRESHOLDS.TEMPERATURE.CRITICAL_HIGH) {
        return {
            status: 'critical',
            message: 'Temperature is dangerously high. Heat stress risk.',
            recommendation: 'Increase irrigation and provide shade if possible.',
        };
    }
    if (value >= THRESHOLDS.TEMPERATURE.WARNING_HIGH) {
        return {
            status: 'warning',
            message: 'Temperature is quite high.',
            recommendation: 'Consider extra watering during peak heat hours.',
        };
    }
    return {
        status: 'healthy',
        message: 'Temperature is optimal for most crops.',
        recommendation: 'Current conditions are ideal for growth.',
    };
}

function diagnoseHumidity(value: number): SensorDiagnosis {
    if (value < THRESHOLDS.HUMIDITY.CRITICAL_LOW) {
        return {
            status: 'critical',
            message: 'Air humidity is critically low.',
            recommendation: 'Increase misting or fog irrigation to prevent leaf stress.',
        };
    }
    if (value < THRESHOLDS.HUMIDITY.WARNING_LOW) {
        return {
            status: 'warning',
            message: 'Air humidity is below optimal.',
            recommendation: 'Monitor plants for signs of desiccation.',
        };
    }
    if (value >= THRESHOLDS.HUMIDITY.CRITICAL_HIGH) {
        return {
            status: 'critical',
            message: 'Air humidity is extremely high. Disease risk.',
            recommendation: 'Improve ventilation to prevent fungal growth.',
        };
    }
    if (value >= THRESHOLDS.HUMIDITY.WARNING_HIGH) {
        return {
            status: 'warning',
            message: 'Air humidity is quite high.',
            recommendation: 'Ensure good air circulation around plants.',
        };
    }
    return {
        status: 'healthy',
        message: 'Air humidity is optimal for healthy growth.',
        recommendation: 'Conditions are ideal for most crops.',
    };
}

function getGlobalDiagnosis(
    soil: SensorDiagnosis,
    temp: SensorDiagnosis,
    humidity: SensorDiagnosis
): DiagnosisResult['global'] {
    const statuses = [soil.status, temp.status, humidity.status];
    const hasCritical = statuses.includes('critical');
    const hasWarning = statuses.includes('warning');
    const recommendations: string[] = [];

    // Collect key recommendations
    if (soil.status !== 'healthy' && soil.recommendation) {
        recommendations.push(soil.recommendation);
    }
    if (temp.status === 'critical' && temp.recommendation) {
        recommendations.push(temp.recommendation);
    }
    if (humidity.status === 'critical' && humidity.recommendation) {
        recommendations.push(humidity.recommendation);
    }

    // If no critical issues, add general recommendations
    if (recommendations.length === 0) {
        if (hasWarning) {
            recommendations.push('Monitor sensors closely for the next 24 hours.');
            recommendations.push('Review irrigation schedule for optimization.');
        } else {
            recommendations.push('All systems operating normally.');
            recommendations.push('Continue with regular maintenance schedule.');
        }
    }

    if (hasCritical) {
        return {
            status: 'critical',
            message: 'Critical conditions detected. Immediate action required.',
            recommendations: recommendations.slice(0, 3),
        };
    }

    if (hasWarning) {
        return {
            status: 'warning',
            message: 'Some sensors show warning levels. Monitor closely.',
            recommendations: recommendations.slice(0, 3),
        };
    }

    return {
        status: 'healthy',
        message: 'All sensors report healthy conditions. Farm is thriving!',
        recommendations: recommendations.slice(0, 3),
    };
}

export function getSensorDiagnosis(sensorData: SensorData | null): DiagnosisResult {
    if (!sensorData) {
        return {
            soil: { status: 'offline', message: 'No data available' },
            temperature: { status: 'offline', message: 'No data available' },
            humidity: { status: 'offline', message: 'No data available' },
            global: {
                status: 'offline',
                message: 'Unable to retrieve sensor data',
                recommendations: ['Check sensor connections', 'Verify backend is running'],
            },
        };
    }

    const soil = diagnoseSoil(sensorData.soilHumidity.value);
    const temp = diagnoseTemperature(sensorData.dht22.temperature);
    const humidity = diagnoseHumidity(sensorData.dht22.humidity);
    const global = getGlobalDiagnosis(soil, temp, humidity);

    return { soil, temperature: temp, humidity, global };
}

export function getStatusColor(status: SensorStatus, isDark: boolean = true): string {
    switch (status) {
        case 'healthy':
            return isDark ? '#00ff88' : '#16a34a';
        case 'warning':
            return isDark ? '#ffaa00' : '#ea580c';
        case 'critical':
            return isDark ? '#ff0044' : '#dc2626';
        case 'offline':
            return '#666666';
    }
}

