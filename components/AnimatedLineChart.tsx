import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

interface DataPoint {
    value: number;
    timestamp: Date | string;
}

interface AnimatedLineChartProps {
    data: DataPoint[];
    title: string;
    color?: string;
    height?: number;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function AnimatedLineChart({
    data,
    title,
    color,
    height = 200,
}: AnimatedLineChartProps) {
    const { colors, isDark } = useTheme();
    const animatedValue = useRef(new Animated.Value(0)).current;
    const chartColor = color || colors.neonGreen;

    useEffect(() => {
        animatedValue.setValue(0);
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
        }).start();
    }, [data]);

    const width = Dimensions.get('window').width - Spacing.md * 4;
    const padding = Spacing.md;

    if (!data || data.length === 0) {
        return (
            <View style={[styles.container, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                <View style={[styles.emptyState, { height }]}>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No data available</Text>
                </View>
            </View>
        );
    }

    // Calculate min and max for scaling
    const values = data.map(d => d.value);
    const minValue = Math.min(...values) * 0.95;
    const maxValue = Math.max(...values) * 1.05;
    const range = maxValue - minValue || 1;

    // Generate path
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    const stepX = chartWidth / (data.length - 1 || 1);

    let pathD = '';
    data.forEach((point, index) => {
        const x = padding + index * stepX;
        const y = padding + chartHeight - ((point.value - minValue) / range) * chartHeight;
        pathD += index === 0 ? `M ${x},${y}` : ` L ${x},${y}`;
    });

    // Area path (for gradient fill)
    const areaPathD = `${pathD} L ${padding + chartWidth},${padding + chartHeight} L ${padding},${padding + chartHeight} Z`;

    return (
        <View style={[styles.container, { backgroundColor: colors.glass, borderColor: `${chartColor}40` }]}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <Svg width={width} height={height}>
                <Defs>
                    <SvgLinearGradient id={`gradient-${title}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <Stop offset="0%" stopColor={chartColor} stopOpacity={isDark ? "0.4" : "0.3"} />
                        <Stop offset="100%" stopColor={chartColor} stopOpacity="0" />
                    </SvgLinearGradient>
                </Defs>
                {/* Gradient Area */}
                <AnimatedPath
                    d={areaPathD}
                    fill={`url(#gradient-${title})`}
                />
                {/* Line */}
                <AnimatedPath
                    d={pathD}
                    stroke={chartColor}
                    strokeWidth={3}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </Svg>
            <View style={styles.legend}>
                <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                    Min: {minValue.toFixed(1)} | Max: {maxValue.toFixed(1)}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: BorderRadius.xl,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        borderWidth: 1.5,
    },
    title: {
        fontSize: FontSizes.md,
        fontWeight: FontWeights.bold,
        marginBottom: Spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    emptyState: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: FontSizes.sm,
    },
    legend: {
        marginTop: Spacing.sm,
        alignItems: 'center',
    },
    legendText: {
        fontSize: FontSizes.xs,
        fontWeight: FontWeights.medium,
    },
});

