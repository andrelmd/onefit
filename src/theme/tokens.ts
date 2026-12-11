export const COLORS = {
  bgBase: '#070B12',
  bgElevated: '#0F1624',

  // Glassmorphism surfaces
  glassFill: 'rgba(255, 255, 255, 0.07)',
  glassFillStrong: 'rgba(255, 255, 255, 0.12)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassBorderStrong: 'rgba(255, 255, 255, 0.24)',
  glassInput: 'rgba(255, 255, 255, 0.08)',

  // Samsung Health & One UI accents
  emerald: '#00D285',
  emeraldSoft: 'rgba(0, 210, 133, 0.16)',
  blue: '#3E91FF',
  blueSoft: 'rgba(62, 145, 255, 0.18)',
  orange: '#FF9F43',
  orangeSoft: 'rgba(255, 159, 67, 0.18)',
  purple: '#9B7BFF',
  purpleSoft: 'rgba(155, 123, 255, 0.18)',
  danger: '#FF5C72',
  dangerSoft: 'rgba(255, 92, 114, 0.16)',

  // Typography
  textPrimary: '#F7FAFF',
  textSecondary: 'rgba(235, 242, 255, 0.72)',
  textMuted: 'rgba(235, 242, 255, 0.45)',
} as const;

export const WORKOUT_ACCENTS = [
  '#00D285',
  '#3E91FF',
  '#FF9F43',
  '#9B7BFF',
  '#FF5C72',
  '#00C2D1',
] as const;

export const RADIUS = {
  card: 26,
  cardSm: 18,
  input: 16,
  pill: 999,
} as const;

export const SPACING = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
} as const;
