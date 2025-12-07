import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';
import { getSensorDiagnosis, getStatusColor } from '../utils/sensorDiagnosis';
import type { SensorData } from '../types';

interface QuickDiagnosisProps {
    sensorData: SensorData;
}

export default function QuickDiagnosis({ sensorData }: QuickDiagnosisProps) {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const diagnosis = getSensorDiagnosis(sensorData);
    const statusColor = getStatusColor(diagnosis.global.status, isDark);

    return (
        <TouchableOpacity
            onPress={() => router.push('/analytics')}
            activeOpacity={0.8}
            style={[
                styles.container,
                {
                    backgroundColor: colors.glass,
                    borderWidth: 1.5,
                    borderColor: statusColor + '60',
                },
            ]}
        >
            <LinearGradient
                colors={
                    diagnosis.global.status === 'critical'
                        ? ['#ff004420', '#cc003315']
                        : diagnosis.global.status === 'warning'
                        ? ['#ffaa0020', '#ff880015']
                        : ['#00ff8820', '#00cc6a15']
                }
                style={styles.gradient}
            >
                <View style={styles.header}>
                    <View style={[styles.iconContainer, { backgroundColor: `${statusColor}30` }]}>
                        <Ionicons
                            name={
                                diagnosis.global.status === 'critical'
                                    ? 'alert-circle'
                                    : diagnosis.global.status === 'warning'
                                    ? 'warning'
                                    : 'checkmark-circle'
                            }
                            size={32}
                            color={statusColor}
                        />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={[styles.title, { color: colors.text }]}>System Diagnosis</Text>
                        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20`, borderColor: statusColor }]}>
                            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                            <Text style={[styles.statusText, { color: statusColor }]}>
                                {diagnosis.global.status === 'critical'
                                    ? 'Critical'
                                    : diagnosis.global.status === 'warning'
                                    ? 'Warning'
                                    : 'Healthy'}
                            </Text>
                        </View>
                    </View>
                </View>

                <Text style={[styles.message, { color: colors.text }]}>
                    {diagnosis.global.message}
                </Text>

                <View style={styles.footer}>
                    <Text style={[styles.viewDetails, { color: colors.neonPurple }]}>
                        View Full Analytics
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color={colors.neonPurple} />
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: BorderRadius.xl,
        overflow: 'hidden',
        marginBottom: Spacing.md,
    },
    gradient: {
        padding: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.md,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.xs,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        alignSelf: 'flex-start',
        borderWidth: 1,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: Spacing.xs,
    },
    statusText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    message: {
        fontSize: FontSizes.sm,
        lineHeight: 20,
        marginBottom: Spacing.md,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    viewDetails: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.bold,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginRight: Spacing.xs,
    },
});

