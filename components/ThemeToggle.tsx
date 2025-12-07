import React from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../constants/themeContext';
import { Spacing, BorderRadius } from '../constants/theme';

export default function ThemeToggle() {
    const { mode, toggleTheme, colors } = useTheme();
    const rotateAnim = React.useRef(new Animated.Value(mode === 'dark' ? 0 : 1)).current;

    React.useEffect(() => {
        Animated.spring(rotateAnim, {
            toValue: mode === 'dark' ? 0 : 1,
            useNativeDriver: false,
            friction: 8,
            tension: 40,
        }).start();
    }, [mode]);

    const rotation = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    return (
        <TouchableOpacity
            onPress={toggleTheme}
            style={[
                styles.button,
                {
                    backgroundColor: colors.glassLight,
                    borderColor: colors.glassBorder,
                },
            ]}
            activeOpacity={0.7}
        >
            <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                <Ionicons
                    name={mode === 'dark' ? 'moon' : 'sunny'}
                    size={24}
                    color={mode === 'dark' ? colors.neonCyan : colors.neonGreen}
                />
            </Animated.View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 48,
        height: 48,
        borderRadius: BorderRadius.full,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
    },
});

