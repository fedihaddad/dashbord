import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop, Text as SvgText, Line } from 'react-native-svg';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

interface ColumnData {
    label: string;
    value: number;
    color?: string;
}

interface ColumnChartProps {
    data: ColumnData[];
    title: string;
    height?: number;
    showValues?: boolean;
    color?: string;
}

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export default function ColumnChart({
    data,
    title,
    height = 200,
    showValues = true,
    color,
}: ColumnChartProps) {
    const { colors, isDark } = useTheme();
    const animatedValue = useRef(new Animated.Value(0)).current;
    const chartColor = color || colors.neonGreen;
    const width = Dimensions.get('window').width - Spacing.md * 4;
    const padding = Spacing.md;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2 - 30; // Space for labels

    useEffect(() => {
        animatedValue.setValue(0);
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
        }).start();
    }, [data, animatedValue]);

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

    const maxValue = Math.max(...data.map(d => d.value));
    const columnWidth = (chartWidth / data.length) * 0.6;
    const spacing = (chartWidth / data.length) * 0.4;
    const stepX = chartWidth / data.length;

    return (
        <View style={[styles.container, { backgroundColor: colors.glass, borderColor: `${chartColor}40` }]}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <Svg width={width} height={height}>
                <Defs>
                    <SvgLinearGradient id={`column-gradient-${title}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <Stop offset="0%" stopColor={chartColor} stopOpacity="1" />
                        <Stop offset="100%" stopColor={chartColor} stopOpacity="0.6" />
                    </SvgLinearGradient>
                </Defs>
                {/* Grid line */}
                <Line
                    x1={padding}
                    y1={padding + chartHeight}
                    x2={padding + chartWidth}
                    y2={padding + chartHeight}
                    stroke={colors.glassBorder}
                    strokeWidth={1}
                />
                {data.map((item, index) => {
                    const x = padding + index * stepX + spacing / 2;
                    const barHeight = (item.value / maxValue) * chartHeight;
                    const y = padding + chartHeight - barHeight;
                    const itemColor = item.color || chartColor;

                    const animatedHeight = animatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, barHeight],
                    });

                    const animatedY = animatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [padding + chartHeight, y],
                    });

                    return (
                        <React.Fragment key={index}>
                            <AnimatedRect
                                x={x}
                                y={animatedY}
                                width={columnWidth}
                                height={animatedHeight}
                                fill={`url(#column-gradient-${title})`}
                                rx={4}
                            />
                            {showValues && (
                                <SvgText
                                    x={x + columnWidth / 2}
                                    y={y - 5}
                                    fill={colors.text}
                                    fontSize={FontSizes.xs}
                                    fontWeight={FontWeights.bold}
                                    textAnchor="middle"
                                >
                                    {Math.round(item.value)}
                                </SvgText>
                            )}
                            <SvgText
                                x={x + columnWidth / 2}
                                y={padding + chartHeight + 20}
                                fill={colors.textSecondary}
                                fontSize={FontSizes.xs}
                                fontWeight={FontWeights.medium}
                                textAnchor="middle"
                            >
                                {item.label}
                            </SvgText>
                        </React.Fragment>
                    );
                })}
            </Svg>
            <View style={styles.legend}>
                <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                    Max: {maxValue.toFixed(0)}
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

