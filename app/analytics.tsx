import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getSensorData } from '../services/api';
import { getWeatherForecast } from '../services/weather';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';
import { WEATHER_CONFIG } from '../constants/config';
import AnimatedLineChart from '../components/AnimatedLineChart';
import PieChart from '../components/PieChart';
import ColumnChart from '../components/ColumnChart';
import { getSensorDiagnosis, getStatusColor } from '../utils/sensorDiagnosis';
import { addSensorReading } from '../utils/sensorHistory';
import type { SensorData, WeatherForecast } from '../types';

export default function AnalyticsScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const [sensors, setSensors] = useState<SensorData | null>(null);
    const [weather, setWeather] = useState<WeatherForecast | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [sensorData, weatherData] = await Promise.all([
                getSensorData(),
                getWeatherForecast(WEATHER_CONFIG.DEFAULT_LOCATION.lat, WEATHER_CONFIG.DEFAULT_LOCATION.lon),
            ]);
            setSensors(sensorData);
            setWeather(weatherData);
            addSensorReading(sensorData);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 300000); // Update every 5 minutes (weather updates less frequently)
        return () => clearInterval(interval);
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const diagnosis = getSensorDiagnosis(sensors);

    // Prepare weather data for line charts
    const weatherTempData = weather
        ? weather.hourly.map(h => ({
              value: h.temperature,
              timestamp: h.time,
          }))
        : [];

    const weatherHumidityData = weather
        ? weather.hourly.map(h => ({
              value: h.humidity,
              timestamp: h.time,
          }))
        : [];

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <View style={[styles.loadingIcon, { backgroundColor: `${colors.neonPurple}20` }]}>
                    <Ionicons name="analytics" size={64} color={colors.neonPurple} />
                </View>
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading analytics...</Text>
            </View>
        );
    }

    // Prepare pie chart data for sensor status distribution
    const sensorStatusData = sensors
        ? [
              {
                  label: 'Healthy',
                  value: [
                      diagnosis.soil.status,
                      diagnosis.temperature.status,
                      diagnosis.humidity.status,
                  ].filter(s => s === 'healthy').length,
                  color: colors.neonGreen,
              },
              {
                  label: 'Warning',
                  value: [
                      diagnosis.soil.status,
                      diagnosis.temperature.status,
                      diagnosis.humidity.status,
                  ].filter(s => s === 'warning').length,
                  color: colors.warning,
              },
              {
                  label: 'Critical',
                  value: [
                      diagnosis.soil.status,
                      diagnosis.temperature.status,
                      diagnosis.humidity.status,
                  ].filter(s => s === 'critical').length,
                  color: colors.critical,
              },
          ]
        : [];

    // Prepare column chart data for current sensor values
    const sensorValuesData = sensors
        ? [
              {
                  label: 'Soil',
                  value: Math.round(sensors.soilHumidity.value),
                  color: getStatusColor(diagnosis.soil.status, isDark),
              },
              {
                  label: 'Temp',
                  value: Math.round(sensors.dht22.temperature),
                  color: getStatusColor(diagnosis.temperature.status, isDark),
              },
              {
                  label: 'Humidity',
                  value: Math.round(sensors.dht22.humidity),
                  color: getStatusColor(diagnosis.humidity.status, isDark),
              },
          ]
        : [];

    // Prepare pie chart data for sensor type distribution
    const sensorTypeData = sensors
        ? [
              {
                  label: 'Soil Moisture',
                  value: sensors.soilHumidity.value,
                  color: colors.neonGreen,
              },
              {
                  label: 'Temperature',
                  value: sensors.dht22.temperature * 2, // Scale for visibility
                  color: colors.neonBlue,
              },
              {
                  label: 'Humidity',
                  value: sensors.dht22.humidity,
                  color: colors.neonPurple,
              },
          ]
        : [];

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.contentContainer}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.neonPurple}
                />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.neonPurple} />
                </TouchableOpacity>
                <View style={[styles.headerIcon, { backgroundColor: `${colors.neonPurple}20` }]}>
                    <Ionicons name="analytics" size={28} color={colors.neonPurple} />
                </View>
                <View style={styles.headerTextContainer}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Analytics</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.neonPurple }]}>
                        Charts & Visualizations
                    </Text>
                </View>
            </View>

            {/* Pie Charts Section */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Pie Charts</Text>

            <PieChart
                data={sensorStatusData}
                title="Sensor Status Distribution"
                size={220}
                showLabels={true}
                showLegend={true}
            />

            <PieChart
                data={sensorTypeData}
                title="Sensor Type Distribution"
                size={220}
                showLabels={true}
                showLegend={true}
            />

            {/* Column Charts Section */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Column Charts</Text>

            <ColumnChart
                data={sensorValuesData}
                title="Current Sensor Values"
                height={220}
                showValues={true}
            />

            {/* Weather Line Charts Section */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Weather Charts</Text>

            {weatherTempData.length > 0 && (
                <AnimatedLineChart
                    data={weatherTempData}
                    title="Temperature Forecast (24h)"
                    color={colors.neonBlue}
                />
            )}

            {weatherHumidityData.length > 0 && (
                <AnimatedLineChart
                    data={weatherHumidityData}
                    title="Humidity Forecast (24h)"
                    color={colors.neonCyan}
                />
            )}

            {weatherTempData.length === 0 && (
                <View style={[styles.noDataCard, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                    <Ionicons name="cloud-offline" size={32} color={colors.textSecondary} />
                    <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                        Weather data will appear once forecast is loaded
                    </Text>
                </View>
            )}

            {/* Info Footer */}
            <View style={[styles.infoFooter, { backgroundColor: colors.glassLight }]}>
                <Ionicons name="information-circle-outline" size={20} color={colors.textSecondary} />
                <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                    Weather charts show 24-hour forecast. Data updates every 5 minutes.
                </Text>
            </View>
        </ScrollView>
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
        alignItems: 'center',
        marginBottom: Spacing.xl,
        paddingTop: Spacing.sm,
    },
    backButton: {
        marginRight: Spacing.sm,
    },
    headerIcon: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    headerTextContainer: {
        flex: 1,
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
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        marginTop: Spacing.xl,
        marginBottom: Spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    noDataCard: {
        padding: Spacing.xl,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        borderWidth: 1,
        marginBottom: Spacing.md,
    },
    noDataText: {
        fontSize: FontSizes.sm,
        marginTop: Spacing.md,
        textAlign: 'center',
        lineHeight: 20,
    },
    infoFooter: {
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
        lineHeight: 18,
    },
});
