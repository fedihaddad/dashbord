import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WeatherCard from '../../components/WeatherCard';
import LocationSettings from '../../components/LocationSettings';
import { getWeatherForecast } from '../../services/weather';
import { Colors, Spacing, FontSizes, FontWeights, BorderRadius } from '../../constants/theme';
import { WEATHER_CONFIG } from '../../constants/config';
import type { WeatherForecast } from '../../types';

interface LocationState {
    lat: number;
    lon: number;
    name: string;
}

export default function WeatherScreen() {
    const [weather, setWeather] = useState<WeatherForecast | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [locationModalVisible, setLocationModalVisible] = useState(false);
    const [location, setLocation] = useState<LocationState>({
        lat: WEATHER_CONFIG.DEFAULT_LOCATION.lat,
        lon: WEATHER_CONFIG.DEFAULT_LOCATION.lon,
        name: 'Default Location'
    });

    // Load saved location on startup
    useEffect(() => {
        loadSavedLocation();
    }, []);

    // Fetch weather whenever location changes
    useEffect(() => {
        fetchWeather();
    }, [location]);

    const loadSavedLocation = async () => {
        try {
            const saved = await AsyncStorage.getItem('user_location');
            if (saved) {
                setLocation(JSON.parse(saved));
            }
        } catch (error) {
            console.error('Failed to load location', error);
        }
    };

    const saveLocation = async (newLocation: LocationState) => {
        try {
            await AsyncStorage.setItem('user_location', JSON.stringify(newLocation));
            setLocation(newLocation);
        } catch (error) {
            console.error('Failed to save location', error);
            Alert.alert('Error', 'Failed to save location settings');
        }
    };

    const fetchWeather = async () => {
        try {
            const data = await getWeatherForecast(location.lat, location.lon);
            setWeather(data);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch weather data');
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchWeather();
    };

    if (loading && !weather) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="partly-sunny" size={64} color={Colors.primary} />
                <Text style={styles.loadingText}>Loading weather forecast...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.contentContainer}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={Colors.primary}
                    />
                }
            >
                {/* Header with Location */}
                <View style={styles.header}>
                    <View style={styles.headerTitleContainer}>
                        <Ionicons name="partly-sunny" size={32} color={Colors.primary} />
                        <Text style={styles.headerTitle}>Forecast</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.locationButton}
                        onPress={() => setLocationModalVisible(true)}
                    >
                        <Ionicons name="location-sharp" size={16} color={Colors.white} />
                        <Text style={styles.locationButtonText}>
                            {location.name.length > 15 ? location.name.substring(0, 15) + '...' : location.name}
                        </Text>
                    </TouchableOpacity>
                </View>

                {weather && (
                    <>
                        {/* Weather Forecast Card */}
                        <WeatherCard
                            hourlyForecast={weather.hourly}
                            rainProbability={weather.rainProbability}
                            recommendation={weather.recommendation}
                        />

                        {/* Rain Probability Summary */}
                        <View style={styles.summaryCard}>
                            <View style={styles.summaryRow}>
                                <Ionicons name="water" size={24} color={Colors.info} />
                                <Text style={styles.summaryLabel}>Max Rain Probability</Text>
                            </View>
                            <Text style={styles.summaryValue}>{Math.round(weather.rainProbability)}%</Text>
                        </View>

                        {/* Smart Irrigation Advice */}
                        <View style={styles.adviceCard}>
                            <Ionicons name="bulb" size={24} color={Colors.warning} />
                            <View style={styles.adviceTextContainer}>
                                <Text style={styles.adviceTitle}>Smart Irrigation Advice</Text>
                                <Text style={styles.adviceText}>
                                    {weather.willRain
                                        ? 'Rain is expected in the next 24 hours. The system will automatically prevent watering to conserve water and avoid overwatering your plants.'
                                        : 'No significant rain expected. You can safely water your plants if soil humidity is low.'}
                                </Text>
                            </View>
                        </View>
                    </>
                )}

                {/* Info Note */}
                <View style={styles.infoNote}>
                    <Ionicons name="information-circle-outline" size={20} color={Colors.textSecondary} />
                    <Text style={styles.infoText}>
                        Weather data for {location.name}. Updates every 30 minutes.
                    </Text>
                </View>
            </ScrollView>

            <LocationSettings
                visible={locationModalVisible}
                onClose={() => setLocationModalVisible(false)}
                onSave={saveLocation}
                currentLocation={location}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    contentContainer: {
        padding: Spacing.md,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    loadingText: {
        fontSize: FontSizes.lg,
        color: Colors.textSecondary,
        marginTop: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginLeft: Spacing.md,
    },
    locationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        gap: Spacing.xs,
    },
    locationButtonText: {
        color: Colors.white,
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
    },
    summaryCard: {
        backgroundColor: Colors.cardBackground,
        padding: Spacing.lg,
        borderRadius: 12,
        marginTop: Spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: FontSizes.md,
        color: Colors.text,
        marginLeft: Spacing.sm,
    },
    summaryValue: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.info,
    },
    adviceCard: {
        backgroundColor: Colors.cardBackground,
        padding: Spacing.lg,
        borderRadius: 12,
        marginTop: Spacing.md,
        flexDirection: 'row',
    },
    adviceTextContainer: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    adviceTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginBottom: Spacing.xs,
    },
    adviceText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        lineHeight: 20,
    },
    infoNote: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.lg,
        padding: Spacing.md,
    },
    infoText: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginLeft: Spacing.sm,
        flex: 1,
    },
});
