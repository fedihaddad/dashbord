import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop, Circle, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius, FontSizes, FontWeights } from '../constants/theme';

interface PieData {
    label: string;
    value: number;
    color?: string;
}

interface PieChartProps {
    data: PieData[];
    title: string;
    size?: number;
    showLabels?: boolean;
    showLegend?: boolean;
}

export default function PieChart({
    data,
    title,
    size = 200,
    showLabels = true,
    showLegend = true,
}: PieChartProps) {
    const { colors, isDark } = useTheme();
    const animatedValue = useRef(new Animated.Value(0)).current;
    const center = size / 2;
    const radius = size / 2 - 20;

    useEffect(() => {
        animatedValue.setValue(0);
        Animated.timing(animatedValue, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
        }).start();
    }, [data, animatedValue]);

    const total = data.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) {
        return (
            <View style={[styles.container, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
                <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                <View style={[styles.emptyState, { height: size }]}>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No data available</Text>
                </View>
            </View>
        );
    }

    let currentAngle = -90; // Start from top
    const paths: Array<{ path: string; color: string; label: string; percentage: number; angle: number }> = [];

    data.forEach((item, index) => {
        const percentage = (item.value / total) * 100;
        const angle = (item.value / total) * 360;
        const color = item.color || (index % 2 === 0 ? colors.neonGreen : colors.neonBlue);

        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;

        const startAngleRad = (startAngle * Math.PI) / 180;
        const endAngleRad = (endAngle * Math.PI) / 180;

        const x1 = center + radius * Math.cos(startAngleRad);
        const y1 = center + radius * Math.sin(startAngleRad);
        const x2 = center + radius * Math.cos(endAngleRad);
        const y2 = center + radius * Math.sin(endAngleRad);

        const largeArcFlag = angle > 180 ? 1 : 0;

        const path = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

        paths.push({
            path,
            color,
            label: item.label,
            percentage,
            angle: currentAngle + angle / 2,
        });

        currentAngle += angle;
    });

    return (
        <View style={[styles.container, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            <View style={styles.chartContainer}>
                <Svg width={size} height={size}>
                    <Defs>
                        {paths.map((item, index) => (
                            <SvgLinearGradient key={`gradient-${index}`} id={`pie-gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <Stop offset="0%" stopColor={item.color} stopOpacity="1" />
                                <Stop offset="100%" stopColor={item.color} stopOpacity="0.7" />
                            </SvgLinearGradient>
                        ))}
                    </Defs>
                    {paths.map((item, index) => {
                        const labelAngleRad = (item.angle * Math.PI) / 180;
                        const labelRadius = radius * 0.7;
                        const labelX = center + labelRadius * Math.cos(labelAngleRad);
                        const labelY = center + labelRadius * Math.sin(labelAngleRad);

                        return (
                            <React.Fragment key={index}>
                                <Path
                                    d={item.path}
                                    fill={`url(#pie-gradient-${index})`}
                                    stroke={colors.background}
                                    strokeWidth={2}
                                />
                                {showLabels && item.percentage > 5 && (
                                    <SvgText
                                        x={labelX}
                                        y={labelY}
                                        fill={colors.text}
                                        fontSize={FontSizes.xs}
                                        fontWeight={FontWeights.bold}
                                        textAnchor="middle"
                                        alignmentBaseline="middle"
                                    >
                                        {item.percentage.toFixed(0)}%
                                    </SvgText>
                                )}
                            </React.Fragment>
                        );
                    })}
                </Svg>
            </View>
            {showLegend && (
                <View style={styles.legend}>
                    {paths.map((item, index) => (
                        <View key={index} style={styles.legendItem}>
                            <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                            <Text style={[styles.legendLabel, { color: colors.text }]}>{item.label}</Text>
                            <Text style={[styles.legendValue, { color: colors.textSecondary }]}>
                                {item.percentage.toFixed(1)}%
                            </Text>
                        </View>
                    ))}
                </View>
            )}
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
    chartContainer: {
        alignItems: 'center',
        marginBottom: Spacing.sm,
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
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    legendColor: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: Spacing.sm,
    },
    legendLabel: {
        fontSize: FontSizes.sm,
        flex: 1,
    },
    legendValue: {
        fontSize: FontSizes.sm,
        fontWeight: FontWeights.medium,
    },
});

