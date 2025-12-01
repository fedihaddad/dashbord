import axios from 'axios';
import { WEATHER_CONFIG } from '../constants/config';
import type { WeatherForecast, WeatherHourly } from '../types';

// Fetch 24-hour weather forecast
export const getWeatherForecast = async (
    lat: number = WEATHER_CONFIG.DEFAULT_LOCATION.lat,
    lon: number = WEATHER_CONFIG.DEFAULT_LOCATION.lon
): Promise<WeatherForecast> => {
    try {
        // Check if API key is configured
        if (WEATHER_CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
            console.log('Weather API key not configured, using mock data');
            return generateMockWeatherData();
        }

        const response = await axios.get(
            `${WEATHER_CONFIG.BASE_URL}/forecast`,
            {
                params: {
                    lat,
                    lon,
                    appid: WEATHER_CONFIG.API_KEY,
                    units: 'metric',
                    cnt: 8, // 8 x 3-hour intervals = 24 hours
                },
            }
        );

        const hourlyData: WeatherHourly[] = response.data.list.map((item: any) => ({
            time: new Date(item.dt * 1000),
            temperature: Math.round(item.main.temp),
            humidity: item.main.humidity,
            rainProbability: item.pop * 100, // Probability of precipitation
            weatherCondition: item.weather[0].main,
            icon: item.weather[0].icon,
        }));

        const maxRainProbability = Math.max(...hourlyData.map(h => h.rainProbability));
        const willRain = maxRainProbability > 50;

        return {
            hourly: hourlyData,
            willRain,
            rainProbability: maxRainProbability,
            recommendation: willRain ? 'wait_for_rain' : 'safe_to_water',
        };
    } catch (error) {
        console.error('Error fetching weather data:', error);
        return generateMockWeatherData();
    }
};

// Generate mock weather data for testing
const generateMockWeatherData = (): WeatherForecast => {
    const hourlyData: WeatherHourly[] = [];
    const now = new Date();

    for (let i = 0; i < 8; i++) {
        const time = new Date(now.getTime() + i * 3 * 60 * 60 * 1000); // 3-hour intervals
        const rainProb = Math.random() * 100;

        hourlyData.push({
            time,
            temperature: Math.floor(Math.random() * 15) + 15, // 15-30°C
            humidity: Math.floor(Math.random() * 30) + 50, // 50-80%
            rainProbability: rainProb,
            weatherCondition: rainProb > 60 ? 'Rain' : rainProb > 30 ? 'Clouds' : 'Clear',
            icon: rainProb > 60 ? '10d' : rainProb > 30 ? '03d' : '01d',
        });
    }

    const maxRainProbability = Math.max(...hourlyData.map(h => h.rainProbability));
    const willRain = maxRainProbability > 50;

    return {
        hourly: hourlyData,
        willRain,
        rainProbability: maxRainProbability,
        recommendation: willRain ? 'wait_for_rain' : 'safe_to_water',
    };
};

// Get weather icon URL
export const getWeatherIconUrl = (icon: string): string => {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
};

// Geocoding: Get coordinates from city name
export const getCoordinatesByCity = async (city: string): Promise<{ lat: number; lon: number; name: string } | null> => {
    if (WEATHER_CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
        // Mock response for testing
        return { lat: 36.8065, lon: 10.1815, name: city };
    }
    try {
        const response = await axios.get(
            `https://api.openweathermap.org/geo/1.0/direct`,
            {
                params: {
                    q: city,
                    limit: 1,
                    appid: WEATHER_CONFIG.API_KEY,
                },
            }
        );
        if (response.data && response.data.length > 0) {
            const { lat, lon, name } = response.data[0];
            return { lat, lon, name };
        }
        return null;
    } catch (error) {
        console.error('Error fetching coordinates:', error);
        return null;
    }
};

// Reverse Geocoding: Get city name from coordinates
export const getCityByCoordinates = async (lat: number, lon: number): Promise<string | null> => {
    if (WEATHER_CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
        return 'Tunis (Mock)';
    }
    try {
        const response = await axios.get(
            `https://api.openweathermap.org/geo/1.0/reverse`,
            {
                params: {
                    lat,
                    lon,
                    limit: 1,
                    appid: WEATHER_CONFIG.API_KEY,
                },
            }
        );
        if (response.data && response.data.length > 0) {
            return response.data[0].name;
        }
        return null;
    } catch (error) {
        console.error('Error fetching city name:', error);
        return null;
    }
};
