export const Colors = {
  primary: '#16a34a',
  primaryDark: '#15803d',
  secondary: '#0ea5e9',
  background: '#0a0e1a',
  cardBackground: 'rgba(15, 23, 42, 0.8)',
  surface: 'rgba(30, 41, 59, 0.6)',
  text: '#f1f5f9',
  textSecondary: '#cbd5e1',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  error: '#ef4444',
  info: '#3b82f6',
  white: '#ffffff',
  black: '#000000',
  
  // Neon Colors
  neonGreen: '#00ff88',
  neonTeal: '#00ffcc',
  neonCyan: '#00ffff',
  neonBlue: '#0088ff',
  neonPurple: '#aa00ff',
  neonPink: '#ff00aa',
  neonMagenta: '#ff00ff',
  
  // Status Colors
  healthy: '#00ff88',
  critical: '#ff0044',
  offline: '#666666',
  
  // Glassmorphism
  glass: 'rgba(15, 23, 42, 0.75)',
  glassLight: 'rgba(30, 41, 59, 0.5)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',
};

export const Gradients = {
  primary: ['#16a34a', '#15803d'],
  secondary: ['#0ea5e9', '#0284c7'],
  success: ['#22c55e', '#16a34a'],
  warning: ['#f59e0b', '#d97706'],
  danger: ['#ef4444', '#dc2626'],
  background: ['#0a0e1a', '#1e293b'],
  card: ['rgba(15, 23, 42, 0.8)', 'rgba(30, 41, 59, 0.6)'],
  
  // Neon Gradients
  neonGreen: ['#00ff88', '#00cc6a'],
  neonBlue: ['#0088ff', '#0066cc'],
  neonPurple: ['#aa00ff', '#8800cc'],
  neonCyan: ['#00ffff', '#00cccc'],
  
  // Aurora Background
  aurora: ['#0a0e1a', '#1a1f35', '#0a0e1a'],
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  // Neon Glows
  neonGreen: {
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  neonBlue: {
    shadowColor: '#0088ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  neonPurple: {
    shadowColor: '#aa00ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
  neonPink: {
    shadowColor: '#ff0044',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
  },
};

