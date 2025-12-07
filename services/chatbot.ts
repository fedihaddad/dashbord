import axios from 'axios';
import { API_CONFIG } from '../constants/config';
import { getSensorData, getPumpStatus } from './api';
import { getWeatherForecast } from './weather';
import { WEATHER_CONFIG } from '../constants/config';
import type { SensorData, PumpStatus, WeatherForecast } from '../types';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date | string;
}

export interface SystemContext {
    sensors?: SensorData;
    pump?: PumpStatus;
    weather?: WeatherForecast;
    timestamp: Date;
}

export interface ChatbotRequest {
    messages: Array<{ role: string; content: string }>;
    context?: SystemContext | null;
}

export interface ChatbotResponse {
    success: boolean;
    assistantMessage?: string;
    error?: string;
}

// Fetch current system context (sensors, pump, weather)
export async function getSystemContext(): Promise<SystemContext | null> {
    try {
        const [sensors, pump, weather] = await Promise.allSettled([
            getSensorData(),
            getPumpStatus(),
            getWeatherForecast(WEATHER_CONFIG.DEFAULT_LOCATION.lat, WEATHER_CONFIG.DEFAULT_LOCATION.lon),
        ]);

        const context: SystemContext = {
            timestamp: new Date(),
        };

        if (sensors.status === 'fulfilled') {
            context.sensors = sensors.value;
        }
        if (pump.status === 'fulfilled') {
            context.pump = pump.value;
        }
        if (weather.status === 'fulfilled') {
            context.weather = weather.value;
        }

        return context;
    } catch (error) {
        console.error('Failed to fetch system context:', error);
        return null;
    }
}

// Send chat message to backend
export async function sendChatMessage(
    messages: ChatMessage[],
    context: SystemContext | null = null
): Promise<{ assistantMessage: string }> {
    try {
        // Convert messages to API format (last 20 messages to avoid token limits)
        const recentMessages = messages.slice(-20).map(msg => ({
            role: msg.role,
            content: msg.content,
        }));

        const requestBody: ChatbotRequest = {
            messages: recentMessages,
            context: context || undefined,
        };

        const response = await axios.post<ChatbotResponse>(
            `${API_CONFIG.BASE_URL}/chatbot`,
            requestBody,
            {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 30000, // 30 seconds timeout
            }
        );

        if (response.data.success && response.data.assistantMessage) {
            return { assistantMessage: response.data.assistantMessage };
        }

        throw new Error(response.data.error || 'Invalid response from chatbot');
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
                throw new Error('Cannot connect to assistant service. Please check your connection.');
            }
            if (error.response) {
                throw new Error(error.response.data?.error || 'Chatbot service error');
            }
        }
        throw error;
    }
}

