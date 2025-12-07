import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { Colors, Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

interface CircularGaugeProps {
    value: number;
    maxValue: number;
    title: string;
    unit: string;
    icon: keyof typeof Ionicons.glyphMap;
    status?: 'normal' | 'warning' | 'critical';
    size?: number;
    strokeWidth?: number;
    colors?: ThemeColors;
}

interface ThemeColors {
    background?: string;
    text?: string;
    textSecondary?: string;
    neonGreen?: string;
    critical?: string;
    warning?: string;
}

export default function CircularGauge({
    value,
    maxValue,
    title,
    unit,
    icon,
    status = 'normal',
    size = 160,
    strokeWidth = 12,
    colors,
}: CircularGaugeProps) {
    const animatedValue = useRef(new Animated.Value(0)).current;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const percentage = Math.min((value / maxValue) * 100, 100);

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: percentage,
            duration: 1200,
            useNativeDriver: false,
        }).start();
    }, [percentage]);

    const getStatusColor = () => {
        const themeColors = colors || Colors;
        switch (status) {
            case 'critical':
                return themeColors.critical || Colors.critical;
            case 'warning':
                return themeColors.warning || Colors.warning;
            default:
                return themeColors.neonGreen || Colors.neonGreen;
        }
    };

    const statusColor = getStatusColor();
    const themeColors = colors || Colors;

    return (
        <View style={[styles.container, { backgroundColor: themeColors.background || Colors.glass }]}>
            <View style={styles.gaugeContainer}>
                <Svg width={size} height={size} style={styles.svg}>
                    <Defs>
                        <SvgLinearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="100%" y2="100%">
                            <Stop offset="0%" stopColor={statusColor} stopOpacity="1" />
                            <Stop offset="100%" stopColor={statusColor} stopOpacity="0.6" />
                        </SvgLinearGradient>
                    </Defs>
                    {/* Background Circle */}
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={`${statusColor}20`}
                        strokeWidth={strokeWidth}
                        fill="none"
                    />
                    {/* Animated Progress Circle */}
                    <AnimatedCircle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={`url(#gradient-${title})`}
                        strokeWidth={strokeWidth}
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={animatedValue.interpolate({
                            inputRange: [0, 100],
                            outputRange: [circumference, 0],
                        })}
                        strokeLinecap="round"
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                </Svg>

                <View style={styles.centerContent}>
                    <Ionicons name={icon} size={32} color={statusColor} />
                    <Text style={[styles.value, { color: themeColors.text || Colors.text }]}>
                        {Math.round(value)}
                    </Text>
                    <Text style={[styles.unit, { color: themeColors.textSecondary || Colors.textSecondary }]}>
                        {unit}
                    </Text>
                </View>
            </View>

            <Text style={[styles.title, { color: themeColors.text || Colors.text }]}>{title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20`, borderColor: statusColor }]}>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                <Text style={[styles.statusText, { color: statusColor }]}>
                    {status === 'normal' ? 'Optimal' : status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
            </View>
        </View>
    );
}

// Animated Circle Component
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const styles = StyleSheet.create({
    container: {
        padding: Spacing.lg,
        borderRadius: BorderRadius.xl,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.glassBorder,
    },
    gaugeContainer: {
        position: 'relative',
        marginBottom: Spacing.md,
    },
    svg: {
        transform: [{ rotate: '0deg' }],
    },
    centerContent: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    value: {
        fontSize: FontSizes.xxxl,
        fontWeight: FontWeights.bold,
        marginTop: Spacing.xs,
        letterSpacing: -1,
    },
    unit: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
    },
    title: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.semibold,
        marginBottom: Spacing.sm,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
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

