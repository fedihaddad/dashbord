import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WeatherCard from '../../components/WeatherCard';
import LocationSettings from '../../components/LocationSettings';
import { getWeatherForecast } from '../../services/weather';
import { useTheme } from '../../constants/themeContext';
import { Spacing, FontSizes, FontWeights, BorderRadius } from '../../constants/theme';
import { WEATHER_CONFIG } from '../../constants/config';
import type { WeatherForecast } from '../../types';

interface LocationState {
    lat: number;
    lon: number;
    name: string;
}

export default function WeatherScreen() {
    const { colors } = useTheme();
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
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <View style={[styles.loadingIcon, { backgroundColor: `${colors.neonCyan}20` }]}>
                    <Ionicons name="partly-sunny" size={64} color={colors.neonCyan} />
                </View>
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading weather forecast...</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView
                contentContainerStyle={styles.contentContainer}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.neonCyan}
                    />
                }
            >
                {/* Header with Location */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={[styles.headerIcon, { backgroundColor: `${colors.neonCyan}20` }]}>
                            <Ionicons name="partly-sunny" size={28} color={colors.neonCyan} />
                        </View>
                        <View>
                            <Text style={[styles.headerTitle, { color: colors.text }]}>Weather</Text>
                            <Text style={[styles.headerSubtitle, { color: colors.neonCyan }]}>24h Forecast</Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={[styles.locationButton, { backgroundColor: colors.glassLight, borderColor: colors.neonCyan + '60' }]}
                        onPress={() => setLocationModalVisible(true)}
                    >
                        <Ionicons name="location-sharp" size={16} color={colors.neonCyan} />
                        <Text style={[styles.locationButtonText, { color: colors.neonCyan }]}>
                            {location.name.length > 12 ? location.name.substring(0, 12) + '...' : location.name}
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
                        <View style={[styles.summaryCard, { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.neonCyan + '40' }]}>
                            <LinearGradient colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']} style={styles.summaryGradient}>
                                <View style={styles.summaryRow}>
                                    <View style={[styles.summaryIcon, { backgroundColor: `${colors.neonCyan}20` }]}>
                                        <Ionicons name="water" size={24} color={colors.neonCyan} />
                                    </View>
                                    <Text style={[styles.summaryLabel, { color: colors.text }]}>Rain Probability</Text>
                                </View>
                                <Text style={[styles.summaryValue, { color: weather.rainProbability > 50 ? colors.critical : colors.neonCyan }]}>
                                    {Math.round(weather.rainProbability)}%
                                </Text>
                            </LinearGradient>
                        </View>

                        {/* Smart Irrigation Advice */}
                        <View style={[styles.adviceCard, { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.neonPurple + '40' }]}>
                            <LinearGradient colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']} style={styles.adviceGradient}>
                                <View style={[styles.adviceIconContainer, { backgroundColor: `${colors.neonPurple}20` }]}>
                                    <Ionicons name="bulb" size={28} color={colors.neonPurple} />
                                </View>
                                <View style={styles.adviceTextContainer}>
                                    <Text style={[styles.adviceTitle, { color: colors.neonPurple }]}>Smart Advice</Text>
                                    <Text style={[styles.adviceText, { color: colors.textSecondary }]}>
                                        {weather.willRain
                                            ? 'Rain is expected in the next 24 hours. The system will automatically prevent watering to conserve water and avoid overwatering your plants.'
                                            : 'No significant rain expected. You can safely water your plants if soil humidity is low.'}
                                    </Text>
                                </View>
                            </LinearGradient>
                        </View>
                    </>
                )}

                {/* Info Note */}
                <View style={[styles.infoNote, { backgroundColor: colors.glassLight }]}>
                    <Ionicons name="information-circle-outline" size={20} color={colors.textSecondary} />
                    <Text style={[styles.infoText, { color: colors.textSecondary }]}>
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
    },
    contentContainer: {
        padding: Spacing.md,
        paddingBottom: Spacing.xxl,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingIcon: {
        width: 120,
        height: 120,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    loadingText: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.medium,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
        paddingTop: Spacing.sm,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    headerIcon: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    headerTitle: {
        fontSize: FontSizes.xxl + 4,
        fontWeight: FontWeights.bold,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
        marginTop: 2,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    locationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.full,
        gap: Spacing.xs,
        borderWidth: 1,
    },
    locationButtonText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    summaryCard: {
        borderRadius: BorderRadius.xl,
        marginTop: Spacing.md,
        overflow: 'hidden',
    },
    summaryGradient: {
        padding: Spacing.lg,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    summaryIcon: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    summaryLabel: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
    },
    summaryValue: {
        fontSize: FontSizes.xxxl,
        fontWeight: FontWeights.bold,
        letterSpacing: -1,
    },
    adviceCard: {
        borderRadius: BorderRadius.xl,
        marginTop: Spacing.md,
        overflow: 'hidden',
    },
    adviceGradient: {
        padding: Spacing.lg,
    },
    adviceIconContainer: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    adviceTextContainer: {
        flex: 1,
    },
    adviceTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    adviceText: {
        fontSize: FontSizes.sm,
        lineHeight: 22,
    },
    infoNote: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.xl,
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
    },
    infoText: {
        fontSize: FontSizes.xs,
        marginLeft: Spacing.sm,
        flex: 1,
    },
});
