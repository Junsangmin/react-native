// 다크 테마 컬러 시스템
export const colors = {
  // Background
  bg: '#0a0f1e',
  bgSecondary: '#111827',
  surface: 'rgba(255, 255, 255, 0.06)',
  surfaceHover: 'rgba(255, 255, 255, 0.10)',

  // Brand
  primary: '#8b5cf6',      // violet
  primaryDark: '#7c3aed',
  primaryLight: '#a78bfa',
  secondary: '#22c55e',    // green

  // Text
  text: 'rgba(255, 255, 255, 0.95)',
  textSecondary: 'rgba(255, 255, 255, 0.70)',
  textMuted: 'rgba(255, 255, 255, 0.50)',

  // UI Elements
  border: 'rgba(255, 255, 255, 0.12)',
  borderFocus: 'rgba(139, 92, 246, 0.5)',

  // Status
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',

  // Tags
  tagHot: '#ef4444',
  tagWarm: '#f59e0b',
  tagCold: '#3b82f6',
  tagVip: '#8b5cf6',
  tagDeal: '#22c55e',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  medium: 16,  // React Navigation uses 'medium'
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.37,
    shadowRadius: 7.49,
    elevation: 8,
  },
};
