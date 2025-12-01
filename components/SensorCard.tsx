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
                return Colors.danger;
            case 'warning':
            case 'high':
                return Colors.warning;
            default:
                return Colors.success;
        }
    };

    const defaultGradient = gradient || [Colors.cardBackground, Colors.surface] as const;

    return (
        <View
            style={[styles.card, Shadows.md, { backgroundColor: Colors.cardBackground }]}
        >
            <View style={styles.header}>
                <Ionicons name={icon} size={24} color={Colors.textSecondary} />
                <Text style={styles.title}>{title}</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.value}>{value}</Text>
                <Text style={styles.unit}>{unit}</Text>
            </View>

            <View style={[styles.statusIndicator, { backgroundColor: getStatusColor() }]}>
                <Text style={styles.statusText}>
                    {status === 'normal' ? '✓ Normal' : status.toUpperCase()}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginLeft: Spacing.sm,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: Spacing.md,
    },
    value: {
        fontSize: FontSizes.xxxl,
        fontWeight: FontWeights.bold,
        color: Colors.text,
    },
    unit: {
        fontSize: FontSizes.lg,
        fontWeight: FontWeights.medium,
        color: Colors.textSecondary,
        marginLeft: Spacing.sm,
    },
    statusIndicator: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
        alignSelf: 'flex-start',
    },
    statusText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.semibold,
        color: Colors.white,
    },
});
