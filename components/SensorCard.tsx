import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights, Shadows } from '../constants/theme';

interface SensorCardProps {
    title: string;
    value: string | number;
    unit: string;
    icon: keyof typeof Ionicons.glyphMap;
    status?: 'normal' | 'warning' | 'critical' | 'low' | 'high';
    gradient?: readonly [string, string, ...string[]];
}

export default function SensorCard({
    title,
    value,
    unit,
    icon,
    status = 'normal',
    gradient,
}: SensorCardProps) {
    const getStatusColor = () => {
        switch (status) {
            case 'critical':
            case 'low':
                return Colors.critical;
            case 'warning':
            case 'high':
                return Colors.warning;
            default:
                return Colors.healthy;
        }
    };

    const getStatusGlow = () => {
        switch (status) {
            case 'critical':
            case 'low':
                return Shadows.neonPink;
            case 'warning':
            case 'high':
                return {
                    shadowColor: Colors.warning,
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: 0.5,
                    shadowRadius: 6,
                    elevation: 6,
                };
            default:
                return Shadows.neonGreen;
        }
    };

    const getIconColor = () => {
        switch (status) {
            case 'critical':
            case 'low':
                return Colors.critical;
            case 'warning':
            case 'high':
                return Colors.warning;
            default:
                return Colors.neonGreen;
        }
    };

    const statusColor = getStatusColor();

    return (
        <View
            style={[
                styles.card,
                Shadows.lg,
                {
                    backgroundColor: Colors.glass,
                    borderWidth: 1.5,
                    borderColor: statusColor,
                },
                getStatusGlow(),
            ]}
        >
            <LinearGradient
                colors={['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.02)']}
                style={styles.glassOverlay}
            >
                <View style={styles.header}>
                    <View style={[styles.iconContainer, { backgroundColor: `${getIconColor()}20` }]}>
                        <Ionicons name={icon} size={24} color={getIconColor()} />
                    </View>
                    <Text style={styles.title}>{title}</Text>
                </View>

                <View style={styles.content}>
                    <Text style={[styles.value, { color: statusColor }]}>{value}</Text>
                    <Text style={styles.unit}>{unit}</Text>
                </View>

                <View style={[styles.statusIndicator, { backgroundColor: `${statusColor}30`, borderColor: statusColor }]}>
                    <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                    <Text style={[styles.statusText, { color: statusColor }]}>
                        {status === 'normal' ? 'Optimal' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                </View>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: BorderRadius.xl,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
    glassOverlay: {
        padding: Spacing.lg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: Spacing.sm,
    },
    title: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        color: Colors.text,
        flex: 1,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: Spacing.lg,
    },
    value: {
        fontSize: FontSizes.xxxl + 8,
        fontWeight: FontWeights.bold,
        letterSpacing: -1,
    },
    unit: {
        fontSize: FontSizes.xl,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginLeft: Spacing.sm,
    },
    statusIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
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
});
