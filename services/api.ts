import axios from 'axios';
import { API_CONFIG, SENSOR_THRESHOLDS } from '../constants/config';
import type { SensorData, PumpStatus, PumpControlRequest, ApiResponse } from '../types';

// Export API URL for use in other services
export const API_URL = API_CONFIG.BASE_URL;

// Create axios instance
export const api = axios.create({
    baseURL: API_CONFIG.BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Mock data generator (for testing without backend)
const generateMockSensorData = (): SensorData => {
    const soilHumidity = Math.floor(Math.random() * 60) + 20; // 20-80%
    const temperature = Math.floor(Math.random() * 20) + 15; // 15-35°C
    const airHumidity = Math.floor(Math.random() * 40) + 40; // 40-80%

    return {
        soilHumidity: {
            value: soilHumidity,
            timestamp: new Date(),
            status: soilHumidity < SENSOR_THRESHOLDS.SOIL_HUMIDITY.OPTIMAL_MIN
                ? 'low'
                : soilHumidity > SENSOR_THRESHOLDS.SOIL_HUMIDITY.OPTIMAL_MAX
                    ? 'high'
                    : 'normal',
        },
        dht22: {
            temperature,
            humidity: airHumidity,
            timestamp: new Date(),
            status: temperature < SENSOR_THRESHOLDS.TEMPERATURE.OPTIMAL_MIN ||
                temperature > SENSOR_THRESHOLDS.TEMPERATURE.OPTIMAL_MAX
                ? 'warning'
                : 'normal',
        },
    };
};

// Mock pump status generator
const generateMockPumpStatus = (): PumpStatus => ({
    isRunning: false,
    lastStarted: undefined,
    lastStopped: undefined,
    totalRuntime: 0,
});

// Fetch sensor data
export const getSensorData = async (): Promise<SensorData> => {
    try {
        const response = await api.get<ApiResponse<SensorData>>(API_CONFIG.ENDPOINTS.SENSORS);

        if (response.data.success && response.data.data) {
            return response.data.data;
        }

        throw new Error(response.data.error || 'Failed to fetch sensor data');
    } catch (error) {
        // If backend is not available, return mock data
        if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
            // Suppress console error for connection refused
        } else {
            console.error('Error fetching sensor data:', error);
        }
        return generateMockSensorData();
    }
};

// Helper to parse dates from API response
const parsePumpStatus = (data: any): PumpStatus => ({
    ...data,
    lastStarted: data.lastStarted ? new Date(data.lastStarted) : undefined,
    lastStopped: data.lastStopped ? new Date(data.lastStopped) : undefined,
});

// Get pump status
export const getPumpStatus = async (): Promise<PumpStatus> => {
    try {
        const response = await api.get<ApiResponse<PumpStatus>>(API_CONFIG.ENDPOINTS.PUMP_STATUS);

        if (response.data.success && response.data.data) {
            return parsePumpStatus(response.data.data);
        }

        throw new Error(response.data.error || 'Failed to fetch pump status');
    } catch (error) {
        // Mock pump status
        if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
            // Suppress console error for connection refused
        } else {
            console.error('Error fetching pump status:', error);
        }
        return generateMockPumpStatus();
    }
};

// Control water pump
export const controlPump = async (action: 'start' | 'stop', manual: boolean = true): Promise<PumpStatus> => {
    try {
        const request: PumpControlRequest = { action, manual };
        const response = await api.post<ApiResponse<PumpStatus>>(API_CONFIG.ENDPOINTS.PUMP, request);

        if (response.data.success && response.data.data) {
            return parsePumpStatus(response.data.data);
        }

        throw new Error(response.data.error || 'Failed to control pump');
    } catch (error) {
        // Mock response
        if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
            console.log(`Mock: Pump ${action} command sent (Backend unreachable)`);
        } else {
            console.error('Error controlling pump:', error);
        }

        return {
            ...generateMockPumpStatus(),
            isRunning: action === 'start',
            lastStarted: action === 'start' ? new Date() : undefined,
            lastStopped: action === 'stop' ? new Date() : undefined,
        };
    }
};

// -------------------------------------------------
// Image analysis – sends a photo to the backend and returns the model result
// -------------------------------------------------
export const analyzeImage = async (uri: string) => {
    // Build multipart/form-data payload
    const form = new FormData();
    
    // Ensure proper filename with extension
    let filename = uri.split('/').pop() ?? 'photo.jpg';
    if (!filename.match(/\.(jpg|jpeg|png|bmp)$/i)) {
        filename = 'photo.jpg'; // Default to .jpg if no valid extension
    }
    
    // Determine MIME type from extension
    let filetype = 'image/jpeg';
    if (filename.toLowerCase().endsWith('.png')) {
        filetype = 'image/png';
    } else if (filename.toLowerCase().endsWith('.bmp')) {
        filetype = 'image/bmp';
    }

    // Handle web vs native URIs
    try {
        const isProbablyWeb = typeof window !== 'undefined' && typeof (window as any).document !== 'undefined';

        if (isProbablyWeb) {
            // Fetch the image as a blob
            const resp = await fetch(uri);
            const blob = await resp.blob();
            
            // Create a File object with proper name and type
            const file = new File([blob], filename, { type: filetype });
            form.append('image', file);
        } else {
            // @ts-ignore – React Native's FormData expects this shape
            form.append('image', {
                uri,
                name: filename,
                type: filetype,
            } as any);
        }
    } catch (e) {
        // Fallback for native
        // @ts-ignore
        form.append('image', { uri, name: filename, type: filetype } as any);
    }

    try {
        // Use ngrok URL directly for AI detection
        const NGROK_URL = 'https://a045decaf235.ngrok-free.app';
        const response = await axios.post(`${NGROK_URL}/api/analyze`, form, {
            headers: { 
                'Content-Type': 'multipart/form-data',
                'ngrok-skip-browser-warning': 'true'
            },
            timeout: 60000 // 60 seconds timeout for AI processing
        });

        // Handle response from ngrok backend
        console.log('Backend response:', response.data);
        
        if (response.data && response.data.success) {
            // Parse predictions array from your AI model
            if (response.data.predictions && response.data.predictions.length > 0) {
                const prediction = response.data.predictions[0];
                console.log('First prediction:', prediction);
                
                // Extract fields from prediction
                const disease = prediction.disease || 'Unknown';
                const plant = prediction.plant || '';
                const isHealthy = prediction.is_healthy === true;
                const confidence = prediction.confidence || 0;
                
                // Format the label
                const label = plant 
                    ? `${plant} - ${disease.replace(/_/g, ' ')}` 
                    : disease.replace(/_/g, ' ');
                
                // Generate recommendation based on disease
                let recommendation = '';
                if (isHealthy) {
                    recommendation = `Your ${plant} plant is healthy! Continue with your current care routine.`;
                } else {
                    recommendation = `${disease.replace(/_/g, ' ')} detected on ${plant}. Please consult with a plant specialist for appropriate treatment.`;
                }
                
                return {
                    label: label,
                    healthy: isHealthy,
                    confidence: confidence,
                    recommendation: recommendation,
                    annotatedImage: response.data.annotated_image
                };
            }
            
            // Fallback if no predictions
            return {
                label: 'No detection',
                healthy: true,
                confidence: 0,
                recommendation: 'No plant diseases detected in the image.'
            };
        }

        throw new Error('Invalid response from AI model');
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.response) {
                const msg = error.response.data?.error || error.response.data?.message || error.response.statusText;
                console.error('AI Analysis error:', msg, error.response.data);
                throw new Error(msg || 'Image analysis failed');
            }
            if (error.code === 'ECONNABORTED') {
                throw new Error('Analysis timeout. The AI model is taking too long to respond.');
            }
            if (error.code === 'ERR_NETWORK') {
                throw new Error('Cannot connect to AI model. Please check the ngrok URL.');
            }
        }
        console.error('Analyze request failed:', error);
        throw error;
    }
};

// Analyze the bundled sample image on the backend (no upload required)
export const analyzeSample = async () => {
    try {
        const response = await api.get<ApiResponse<any>>('/analyze/sample');
        if (response.data.success && response.data.data) {
            return response.data.data;
        }
        throw new Error(response.data.error || 'Sample analysis failed');
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ERR_NETWORK') {
                console.warn('Analyze sample failed (network). Returning mock sample result for UI testing.');
                return {
                    label: 'Mock Sample Plant',
                    healthy: false,
                    confidence: 0.72,
                    recommendation: 'This is a mock recommendation because the backend is unreachable.'
                } as any;
            }

            if (error.response) {
                const msg = error.response.data?.error || error.response.statusText;
                console.error('Analyze sample API error:', msg, error.response.data);
                throw new Error(msg || 'Sample analysis failed');
            }
        }

        console.error('Analyze sample request failed:', error);
        throw error;
    }
};

// Fetch notifications history from backend
export const getNotifications = async (): Promise<import('../types').NotificationItem[]> => {
    try {
        const response = await api.get<ApiResponse<import('../types').NotificationItem[]>>('/notifications');
        if (response.data.success && response.data.data) {
            return response.data.data;
        }
        throw new Error(response.data.error || 'Failed to fetch notifications');
    } catch (error) {
        if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
            console.warn('Notifications request failed (network). Returning empty list for UI testing.');
            return [];
        }
        console.error('Error fetching notifications:', error);
        return [];
    }
};

// Schedule pump: startTime as ISO string or time-only 'HH:MM', duration in minutes, repeatCount optional
export const schedulePump = async (payload: { startTime: string; durationMinutes: number; repeatCount?: number }) => {
    try {
        const response = await api.post<ApiResponse<any>>(API_CONFIG.ENDPOINTS.SCHEDULE_PUMP, payload);
        if (response.data.success && response.data.data) {
            return response.data.data;
        }
        throw new Error(response.data.error || 'Schedule request failed');
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ERR_NETWORK') {
                console.warn('Schedule pump failed (network). Returning mock success.');
                return { success: true, scheduled: true, payload } as any;
            }

            if (error.response) {
                const msg = error.response.data?.error || error.response.statusText;
                console.error('Schedule pump API error:', msg, error.response.data);
                throw new Error(msg || 'Schedule request failed');
            }
        }

        console.error('Schedule pump request failed:', error);
        throw error;
    }
};

// Fetch persisted server settings (e.g., discordControlWebhook)
export const getSettings = async (): Promise<any> => {
    try {
        const response = await api.get('/settings');
        if (response.data && response.data.success) return response.data.data;
        return {};
    } catch (e) {
        console.warn('Failed to fetch settings:', e?.message || e);
        return {};
    }
};

// Save the discord control webhook URL (authenticated call)
export const setDiscordWebhook = async (webhook: string) => {
    try {
        const response = await api.post('/settings/discord-webhook', { webhook });
        if (response.data && response.data.success) return response.data.data;
        throw new Error(response.data?.error || 'Failed to save webhook');
    } catch (e: any) {
        const msg = e?.response?.data?.error || e?.message || 'Failed to save webhook';
        throw new Error(msg);
    }
};
