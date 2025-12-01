import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, TextInput, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import WaterPumpControl from '../../components/WaterPumpControl';
import { getPumpStatus, controlPump, getSensorData, schedulePump } from '../../services/api';
import { getWeatherForecast } from '../../services/weather';
import { shouldAllowWatering } from '../../services/automation';
import { Colors, Gradients, Spacing, BorderRadius, FontSizes, FontWeights } from '../../constants/theme';
import type { PumpStatus, SensorData, WeatherForecast, AutomationDecision } from '../../types';
import { logout } from '../../services/auth';
import { useRouter } from 'expo-router';

export default function ControlScreen() {
    const router = useRouter();
    const [pumpStatus, setPumpStatus] = useState<PumpStatus | null>(null);
    const [automation, setAutomation] = useState<AutomationDecision | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [startTime, setStartTime] = useState(''); // expected format HH:MM
    const [durationMinutes, setDurationMinutes] = useState<number | null>(null);
    const [repeatCount, setRepeatCount] = useState<number | null>(null);
    const [scheduling, setScheduling] = useState(false);

    const fetchData = async () => {
        try {
            const [pump, sensors, weather] = await Promise.all([
                getPumpStatus(),
                getSensorData(),
                getWeatherForecast(),
            ]);

            setPumpStatus(pump);

            const decision = shouldAllowWatering(sensors, weather, pump.lastStarted);
            setAutomation(decision);
        } catch (error) {
            Alert.alert('Error', 'Failed to fetch data');
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();

        // Auto-refresh every 3 seconds
        const interval = setInterval(fetchData, 3000);

        return () => clearInterval(interval);
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const handleTogglePump = async (action: 'start' | 'stop') => {
        try {
            // Check automation rules before starting
            // if (action === 'start' && automation && !automation.canWater) {
            //     Alert.alert(...)
            //     return;
            // }

            const newStatus = await controlPump(action, true);
            setPumpStatus(newStatus);
            fetchData();
        } catch (error) {
            Alert.alert('Error', 'Failed to control pump');
            console.error(error);
        }
    };

    if (loading || !pumpStatus || !automation) {
        return (
            <View style={styles.loadingContainer}>
                <Ionicons name="water" size={64} color={Colors.primary} />
                <Text style={styles.loadingText}>Loading pump status...</Text>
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
            {/* Header */}
            <View style={[styles.header, { justifyContent: 'space-between' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="water" size={32} color={Colors.primary} />
                    <Text style={styles.headerTitle}>Water Pump Control</Text>
                </View>
                {/* Profile button intentionally removed here so it's only available on Dashboard */}
            </View>

            {/* Automation Status */}
            <View
                style={[styles.automationCard, { backgroundColor: automation.canWater ? Colors.success : Colors.warning }]}
            >
                <Ionicons
                    name={automation.canWater ? 'checkmark-circle' : 'alert-circle'}
                    size={24}
                    color={Colors.white}
                />
                <View style={styles.automationTextContainer}>
                    <Text style={styles.automationTitle}>
                        {automation.canWater ? 'Safe to Water' : 'Watering Not Recommended'}
                    </Text>
                    <Text style={styles.automationReason}>{automation.reason}</Text>
                </View>
            </View>

            {/* Pump Control */}
            <WaterPumpControl
                isRunning={pumpStatus.isRunning}
                onToggle={handleTogglePump}
            />

            {/* Scheduling Controls */}
            <View style={{ marginTop: Spacing.lg, backgroundColor: Colors.cardBackground, padding: Spacing.lg, borderRadius: BorderRadius.md }}>
                <Text style={{ color: Colors.text, fontWeight: '700', marginBottom: Spacing.sm }}>Schedule Pump</Text>
                <Text style={{ color: Colors.textSecondary, marginBottom: Spacing.xs }}>Start time (HH:MM)</Text>
                <TextInput
                    style={{ backgroundColor: Colors.background, padding: Spacing.sm, borderRadius: BorderRadius.sm, color: Colors.text, borderWidth: 1, borderColor: Colors.surface }}
                    placeholder="07:30"
                    placeholderTextColor={Colors.textSecondary}
                    value={startTime}
                    onChangeText={setStartTime}
                />

                <Text style={{ color: Colors.textSecondary, marginTop: Spacing.sm }}>Duration (minutes)</Text>
                <TextInput
                    style={{ backgroundColor: Colors.background, padding: Spacing.sm, borderRadius: BorderRadius.sm, color: Colors.text, borderWidth: 1, borderColor: Colors.surface }}
                    placeholder="5"
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="numeric"
                    value={durationMinutes != null ? String(durationMinutes) : ''}
                    onChangeText={(t) => setDurationMinutes(t ? parseInt(t, 10) : null)}
                />

                <Text style={{ color: Colors.textSecondary, marginTop: Spacing.sm }}>Repeat count (optional)</Text>
                <TextInput
                    style={{ backgroundColor: Colors.background, padding: Spacing.sm, borderRadius: BorderRadius.sm, color: Colors.text, borderWidth: 1, borderColor: Colors.surface }}
                    placeholder="1"
                    placeholderTextColor={Colors.textSecondary}
                    keyboardType="numeric"
                    value={repeatCount != null ? String(repeatCount) : ''}
                    onChangeText={(t) => setRepeatCount(t ? parseInt(t, 10) : null)}
                />

                <View style={{ marginTop: Spacing.md }}>
                    <TouchableOpacity
                        onPress={async () => {
                            // validate
                            if (!startTime || !/^[0-2]\d:[0-5]\d$/.test(startTime)) {
                                Alert.alert('Validation', 'Please enter a valid start time in HH:MM format');
                                return;
                            }

                            if (!durationMinutes || durationMinutes <= 0) {
                                Alert.alert('Validation', 'Please enter a valid duration in minutes');
                                return;
                            }

                            setScheduling(true);
                            try {
                                const payload: any = { startTime, durationMinutes };
                                if (repeatCount && repeatCount > 0) payload.repeatCount = repeatCount;
                                const res = await schedulePump(payload);
                                Alert.alert('Scheduled', 'Pump scheduled successfully');
                            } catch (e) {
                                console.error(e);
                                Alert.alert('Error', 'Failed to schedule pump');
                            } finally {
                                setScheduling(false);
                            }
                        }}
                        style={{ backgroundColor: Colors.primary, padding: Spacing.md, borderRadius: BorderRadius.lg, alignItems: 'center' }}
                        disabled={scheduling}
                    >
                        {scheduling ? <Ionicons name="hourglass" size={20} color={Colors.white} /> : <Text style={{ color: Colors.white, fontWeight: '700' }}>Schedule Pump</Text>}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Pump Statistics */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Ionicons name="time-outline" size={24} color={Colors.primary} />
                    <Text style={styles.statLabel}>Total Runtime</Text>
                    <Text style={styles.statValue}>{pumpStatus.totalRuntime} min</Text>
                </View>

                {pumpStatus.lastStarted && (
                    <View style={styles.statCard}>
                        <Ionicons name="play-circle-outline" size={24} color={Colors.success} />
                        <Text style={styles.statLabel}>Last Started</Text>
                        <Text style={styles.statValue}>
                            {new Date(pumpStatus.lastStarted).toLocaleTimeString()}
                        </Text>
                    </View>
                )}

                {pumpStatus.lastStopped && (
                    <View style={styles.statCard}>
                        <Ionicons name="stop-circle-outline" size={24} color={Colors.danger} />
                        <Text style={styles.statLabel}>Last Stopped</Text>
                        <Text style={styles.statValue}>
                            {new Date(pumpStatus.lastStopped).toLocaleTimeString()}
                        </Text>
                    </View>
                )}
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
    automationCard: {
        flexDirection: 'row',
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.lg,
    },
    automationTextContainer: {
        flex: 1,
        marginLeft: Spacing.md,
    },
    automationTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.white,
        marginBottom: Spacing.xs,
    },
    automationReason: {
        fontSize: FontSizes.sm,
        color: Colors.white,
        opacity: 0.9,
    },
    statsContainer: {
        marginTop: Spacing.lg,
    },
    statCard: {
        backgroundColor: Colors.cardBackground,
        padding: Spacing.lg,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    statLabel: {
        fontSize: FontSizes.sm,
        color: Colors.textSecondary,
        marginTop: Spacing.sm,
    },
    statValue: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        color: Colors.text,
        marginTop: Spacing.xs,
    },
});
