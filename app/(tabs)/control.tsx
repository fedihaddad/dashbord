import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, TextInput, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import WaterPumpControl from '../../components/WaterPumpControl';
import { getPumpStatus, controlPump, getSensorData, schedulePump } from '../../services/api';
import { getWeatherForecast } from '../../services/weather';
import { shouldAllowWatering } from '../../services/automation';
import { useTheme } from '../../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../../constants/theme';
import type { PumpStatus, SensorData, WeatherForecast, AutomationDecision } from '../../types';
import { logout } from '../../services/auth';
import { useRouter } from 'expo-router';

export default function ControlScreen() {
    const router = useRouter();
    const { colors } = useTheme();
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
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <View style={[styles.loadingIcon, { backgroundColor: `${colors.neonBlue}20` }]}>
                    <Ionicons name="water" size={64} color={colors.neonBlue} />
                </View>
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Loading pump status...</Text>
            </View>
        );
    }

    const statusColor = automation.canWater ? colors.healthy : colors.warning;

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
            {/* Header */}
            <View style={styles.header}>
                <View style={[styles.headerIcon, { backgroundColor: `${colors.neonBlue}20` }]}>
                    <Ionicons name="water" size={28} color={colors.neonBlue} />
                </View>
                <View style={styles.headerTextContainer}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Pump Control</Text>
                    <Text style={[styles.headerSubtitle, { color: colors.neonBlue }]}>System Management</Text>
                </View>
            </View>

            {/* Automation Status */}
            <View
                style={[
                    styles.automationCard, 
                    { 
                        backgroundColor: colors.glass,
                        borderWidth: 1.5,
                        borderColor: statusColor,
                    }
                ]}
            >
                <LinearGradient
                    colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
                    style={styles.automationGradient}
                >
                    <View style={[styles.automationIconContainer, { backgroundColor: `${statusColor}30` }]}>
                        <Ionicons
                            name={automation.canWater ? 'checkmark-circle' : 'alert-circle'}
                            size={32}
                            color={statusColor}
                        />
                    </View>
                    <View style={styles.automationTextContainer}>
                        <Text style={[styles.automationTitle, { color: statusColor }]}>
                            {automation.canWater ? 'Safe to Irrigate' : 'Hold Irrigation'}
                        </Text>
                        <Text style={[styles.automationReason, { color: colors.textSecondary }]}>{automation.reason}</Text>
                    </View>
                </LinearGradient>
            </View>

            {/* Pump Control */}
            <WaterPumpControl
                isRunning={pumpStatus.isRunning}
                onToggle={handleTogglePump}
            />

            {/* Scheduling Controls */}
            <View style={[styles.scheduleCard, { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.neonCyan + '40' }]}>
                <View style={styles.scheduleSectionHeader}>
                    <View style={[styles.scheduleIcon, { backgroundColor: `${colors.neonCyan}20` }]}>
                        <Ionicons name="calendar" size={20} color={colors.neonCyan} />
                    </View>
                    <Text style={[styles.scheduleTitle, { color: colors.neonCyan }]}>Schedule Irrigation</Text>
                </View>
                <Text style={{ color: colors.textSecondary, marginBottom: Spacing.xs }}>Start time (HH:MM)</Text>
                <TextInput
                    style={{ backgroundColor: colors.backgroundSecondary, padding: Spacing.sm, borderRadius: BorderRadius.sm, color: colors.text, borderWidth: 1, borderColor: colors.glassBorder }}
                    placeholder="07:30"
                    placeholderTextColor={colors.textSecondary}
                    value={startTime}
                    onChangeText={setStartTime}
                />

                <Text style={{ color: colors.textSecondary, marginTop: Spacing.sm }}>Duration (minutes)</Text>
                <TextInput
                    style={{ backgroundColor: colors.backgroundSecondary, padding: Spacing.sm, borderRadius: BorderRadius.sm, color: colors.text, borderWidth: 1, borderColor: colors.glassBorder }}
                    placeholder="5"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    value={durationMinutes != null ? String(durationMinutes) : ''}
                    onChangeText={(t) => setDurationMinutes(t ? parseInt(t, 10) : null)}
                />

                <Text style={{ color: colors.textSecondary, marginTop: Spacing.sm }}>Repeat count (optional)</Text>
                <TextInput
                    style={{ backgroundColor: colors.backgroundSecondary, padding: Spacing.sm, borderRadius: BorderRadius.sm, color: colors.text, borderWidth: 1, borderColor: colors.glassBorder }}
                    placeholder="1"
                    placeholderTextColor={colors.textSecondary}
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
                        style={{ backgroundColor: colors.primary, padding: Spacing.md, borderRadius: BorderRadius.lg, alignItems: 'center' }}
                        disabled={scheduling}
                    >
                        {scheduling ? <Ionicons name="hourglass" size={20} color={colors.white} /> : <Text style={{ color: colors.white, fontWeight: '700' }}>Schedule Pump</Text>}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Pump Statistics */}
            <View style={styles.statsContainer}>
                <View style={[styles.statCard, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                    <Ionicons name="time-outline" size={24} color={colors.primary} />
                    <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Runtime</Text>
                    <Text style={[styles.statValue, { color: colors.neonGreen }]}>{pumpStatus.totalRuntime} min</Text>
                </View>

                {pumpStatus.lastStarted && (
                    <View style={[styles.statCard, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                        <Ionicons name="play-circle-outline" size={24} color={colors.healthy} />
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Last Started</Text>
                        <Text style={[styles.statValue, { color: colors.neonGreen }]}>
                            {new Date(pumpStatus.lastStarted).toLocaleTimeString()}
                        </Text>
                    </View>
                )}

                {pumpStatus.lastStopped && (
                    <View style={[styles.statCard, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                        <Ionicons name="stop-circle-outline" size={24} color={colors.critical} />
                        <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Last Stopped</Text>
                        <Text style={[styles.statValue, { color: colors.neonGreen }]}>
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
    automationCard: {
        borderRadius: BorderRadius.xl,
        marginBottom: Spacing.xl,
        overflow: 'hidden',
    },
    automationGradient: {
        flexDirection: 'row',
        padding: Spacing.lg,
        alignItems: 'center',
    },
    automationIconContainer: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    automationTextContainer: {
        flex: 1,
    },
    automationTitle: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.xs,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    automationReason: {
        fontSize: FontSizes.sm,
        lineHeight: 20,
    },
    scheduleCard: {
        marginTop: Spacing.lg,
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
    },
    scheduleSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    scheduleIcon: {
        width: 36,
        height: 36,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    scheduleTitle: {
        fontWeight: '700',
        fontSize: FontSizes.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    statsContainer: {
        marginTop: Spacing.xl,
    },
    statCard: {
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        marginBottom: Spacing.md,
        borderWidth: 1,
    },
    statLabel: {
        fontSize: FontSizes.sm,
        marginTop: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    statValue: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.bold,
        marginTop: Spacing.xs,
    },
});
