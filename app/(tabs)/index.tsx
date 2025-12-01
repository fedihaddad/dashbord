import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SensorCard from '../../components/SensorCard';
import NotificationsPanel from '../../components/NotificationsPanel';
import { getSensorData } from '../../services/api';
import { Colors, Spacing, FontSizes, FontWeights } from '../../constants/theme';
import type { SensorData } from '../../types';

export default function DashboardScreen() {
    const [sensors, setSensors] = useState<SensorData | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const data = await getSensorData();
            setSensors(data);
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
            <View style={styles.loadingContainer}>
                <Ionicons name="analytics" size={64} color={Colors.primary} />
                <Text style={styles.loadingText}>Loading dashboard...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    tintColor={Colors.primary}
                />
            }
        >
            <View style={styles.header}>
                <Ionicons name="analytics" size={32} color={Colors.primary} />
                <Text style={styles.headerTitle}>Farm Dashboard</Text>
            </View>

            <View style={styles.grid}>
                <NotificationsPanel />
                <SensorCard
                    title="Soil Humidity"
                    value={sensors.soilHumidity.value}
                    unit="%"
                    icon="water"
                    status={sensors.soilHumidity.value < 30 ? 'low' : sensors.soilHumidity.value > 80 ? 'high' : 'normal'}
                />
                <SensorCard
                    title="Temperature"
                    value={sensors.dht22.temperature}
                    unit="°C"
                    icon="thermometer"
                    status={sensors.dht22.temperature > 35 ? 'high' : 'normal'}
                />
                <SensorCard
                    title="Air Humidity"
                    value={sensors.dht22.humidity}
                    unit="%"
                    icon="cloud"
                    status='normal'
                />
            </View>
        </ScrollView>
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
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    headerTitle: {
        fontSize: FontSizes.xxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginLeft: Spacing.md,
    },
    grid: {
        // gap removed to prevent potential Android crash
    },
});
