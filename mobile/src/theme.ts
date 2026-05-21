export const COLORS = {
  primary: '#2563EB',      // Updated to requested blue
  primaryLight: '#EFF6FF',
  secondary: '#64748B',    // Updated to requested secondary
  success: '#059669',      // Updated to requested success green
  successLight: '#ECFDF5',
  warning: '#D97706',      // Updated to requested warning amber
  danger: '#DC2626',       // Updated to requested danger red
  background: '#ffffff',
  surface: '#F8FAFC',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  white: '#ffffff',
  glass: 'rgba(255, 255, 255, 0.8)',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,  // Minimum padding for cards
  lg: 24,
  xl: 32,
  xxl: 48,
  buttonVertical: 14, // Minimum vertical padding for buttons
  listVertical: 12,   // Minimum vertical padding for lists
};

export const TYPOGRAPHY = {
  urdu: {
    fontFamily: 'NotoNastaliqUrdu',
    writingDirection: 'rtl' as 'rtl',
  },
  heading: {
    fontWeight: '700' as '700',
    color: '#0F172A',
  },
  body: {
    fontSize: 14,
    color: '#0F172A',
  },
  secondary: {
    fontSize: 14,
    color: '#64748B',
  },
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
};
