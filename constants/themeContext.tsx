import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors as BaseColors, Gradients as BaseGradients } from './theme';

type ThemeMode = 'light' | 'dark';

interface ThemeColors {
    background: string;
    backgroundSecondary: string;
    cardBackground: string;
    glass: string;
    glassLight: string;
    glassBorder: string;
    text: string;
    textSecondary: string;
    neonGreen: string;
    neonCyan: string;
    neonBlue: string;
    neonPurple: string;
    neonPink: string;
    healthy: string;
    warning: string;
    critical: string;
    offline: string;
    white: string;
    primary: string;
}

interface ThemeContextType {
    mode: ThemeMode;
    colors: ThemeColors;
    toggleTheme: () => void;
    isDark: boolean;
}

const THEME_KEY = 'app_theme_mode';

// Light Mode Colors
const lightColors: ThemeColors = {
    background: '#f8fafc',
    backgroundSecondary: '#e2e8f0',
    cardBackground: 'rgba(255, 255, 255, 0.95)',
    glass: 'rgba(255, 255, 255, 0.85)',
    glassLight: 'rgba(248, 250, 252, 0.7)',
    glassBorder: 'rgba(148, 163, 184, 0.3)',
    text: '#0f172a',
    textSecondary: '#475569',
    neonGreen: '#16a34a',
    neonCyan: '#0891b2',
    neonBlue: '#2563eb',
    neonPurple: '#7c3aed',
    neonPink: '#db2777',
    healthy: '#16a34a',
    warning: '#ea580c',
    critical: '#dc2626',
    offline: '#94a3b8',
    white: '#ffffff',
    primary: '#16a34a',
};

// Dark Mode Colors (Existing Neon Theme)
const darkColors: ThemeColors = {
    background: BaseColors.background,
    backgroundSecondary: '#1e293b',
    cardBackground: BaseColors.cardBackground,
    glass: BaseColors.glass,
    glassLight: BaseColors.glassLight,
    glassBorder: BaseColors.glassBorder,
    text: BaseColors.text,
    textSecondary: BaseColors.textSecondary,
    neonGreen: BaseColors.neonGreen,
    neonCyan: BaseColors.neonCyan,
    neonBlue: BaseColors.neonBlue,
    neonPurple: BaseColors.neonPurple,
    neonPink: BaseColors.neonPink,
    healthy: BaseColors.healthy,
    warning: BaseColors.warning,
    critical: BaseColors.critical,
    offline: BaseColors.offline,
    white: BaseColors.white,
    primary: BaseColors.primary,
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<ThemeMode>('dark');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem(THEME_KEY);
            if (savedTheme === 'light' || savedTheme === 'dark') {
                setMode(savedTheme);
            }
        } catch (error) {
            console.error('Failed to load theme:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleTheme = async () => {
        const newMode = mode === 'dark' ? 'light' : 'dark';
        setMode(newMode);
        try {
            await AsyncStorage.setItem(THEME_KEY, newMode);
        } catch (error) {
            console.error('Failed to save theme:', error);
        }
    };

    const colors = mode === 'dark' ? darkColors : lightColors;

    if (isLoading) {
        return null; // Or a simple loading screen
    }

    return (
        <ThemeContext.Provider value={{ mode, colors, toggleTheme, isDark: mode === 'dark' }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
}

