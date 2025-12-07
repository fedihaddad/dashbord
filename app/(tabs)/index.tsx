import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import SensorCard from '../../components/SensorCard';
import CircularGauge from '../../components/CircularGauge';
import ThemeToggle from '../../components/ThemeToggle';
import NotificationsPanel from '../../components/NotificationsPanel';
import { getSensorData } from '../../services/api';
import { useTheme } from '../../constants/themeContext';
import { addSensorReading } from '../../utils/sensorHistory';
import { Spacing, FontSizes, FontWeights, BorderRadius } from '../../constants/theme';
import type { SensorData } from '../../types';

export default function DashboardScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const [sensors, setSensors] = useState<SensorData | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const data = await getSensorData();
            setSensors(data);
            // Store in history for analytics page
            addSensorReading(data);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch sensor data');
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    if (loading || !sensors) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <View style={[styles.loadingIcon, { backgroundColor: `${colors.neonGreen}20` }]}>
                    <Ionicons name="analytics" size={64} color={colors.neonGreen} />
                </View>
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading dashboard...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.contentContainer}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={colors.neonGreen}
                />
            }
        >
            <View style={styles.header}>
                <View style={[styles.headerIcon, { backgroundColor: `${colors.neonGreen}20` }]}>
                    <Ionicons name="leaf" size={28} color={colors.neonGreen} />
                </View>
                <View style={styles.headerTextContainer}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Farm Dashboard</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.neonGreen }]}>Real-time Monitoring</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push('/analytics')}
                    style={[styles.analyticsButton, { backgroundColor: colors.glassLight, borderColor: colors.neonPurple + '60' }]}
                >
                    <Ionicons name="analytics" size={20} color={colors.neonPurple} />
                </TouchableOpacity>
                <ThemeToggle />
            </View>

            <NotificationsPanel />

            {/* Circular Gauges Section */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>System Health</Text>
            <View style={styles.gaugeGrid}>
                <CircularGauge
                    value={sensors.soilHumidity.value}
                    maxValue={100}
                    title="Soil"
                    unit="%"
                    icon="water"
                    status={sensors.soilHumidity.value < 30 ? 'critical' : sensors.soilHumidity.value > 80 ? 'warning' : 'normal'}
                    colors={colors}
                />
                <CircularGauge
                    value={sensors.dht22.temperature}
                    maxValue={50}
                    title="Temp"
                    unit="°C"
                    icon="thermometer"
                    status={sensors.dht22.temperature > 35 ? 'warning' : sensors.dht22.temperature < 10 ? 'critical' : 'normal'}
                    colors={colors}
                />
                <CircularGauge
                    value={sensors.dht22.humidity}
                    maxValue={100}
                    title="Humidity"
                    unit="%"
                    icon="cloud"
                    status={sensors.dht22.humidity < 30 ? 'critical' : sensors.dht22.humidity > 90 ? 'warning' : 'normal'}
                    colors={colors}
                />
            </View>

            {/* Detailed Sensor Cards */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Sensor Details</Text>
            <View style={styles.sensorGrid}>
                <SensorCard
                    title="Soil Moisture"
                    value={Math.round(sensors.soilHumidity.value)}
                    unit="%"
                    icon="water"
                    status={sensors.soilHumidity.value < 30 ? 'low' : sensors.soilHumidity.value > 80 ? 'high' : 'normal'}
                />
                <SensorCard
                    title="Temperature"
                    value={Math.round(sensors.dht22.temperature)}
                    unit="°C"
                    icon="thermometer"
                    status={sensors.dht22.temperature > 35 ? 'high' : sensors.dht22.temperature < 10 ? 'low' : 'normal'}
                />
                <SensorCard
                    title="Air Humidity"
                    value={Math.round(sensors.dht22.humidity)}
                    unit="%"
                    icon="cloud"
                    status={sensors.dht22.humidity < 30 ? 'low' : sensors.dht22.humidity > 90 ? 'high' : 'normal'}
                />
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
    analyticsButton: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
        borderWidth: 1.5,
    },
    sectionTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        marginTop: Spacing.xl,
        marginBottom: Spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    gaugeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    sensorGrid: {
        marginTop: Spacing.md,
    },
});
