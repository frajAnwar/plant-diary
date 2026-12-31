export interface ThemeColors {
  background: string;
  card: string;
  fill: string;
  separator: string;
  text: string;
  textSecondary: string;
  green: string;
  greenTint: string;
  blue: string;
  blueTint: string;
  red: string;
  redTint: string;
  orange: string;
  tabBar: string;
  white: string;
}

// Native iOS Light Mode
export const lightColors: ThemeColors = {
  background: '#F2F2F7',
  card: '#FFFFFF',
  fill: '#E5E5EA',
  separator: '#E5E5EA',
  text: '#000000',
  textSecondary: '#8E8E93',
  green: '#248A3D',
  greenTint: '#E8F7EC',
  blue: '#007AFF',
  blueTint: '#E5F1FF',
  red: '#FF3B30',
  redTint: '#FFE9E8',
  orange: '#FF9500',
  tabBar: '#FFFFFF',
  white: '#FFFFFF',
};

// True OLED Black Dark Mode
export const darkColors: ThemeColors = {
  background: '#000000',
  card: '#1C1C1E',
  fill: '#2C2C2E',
  separator: '#38383A',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  green: '#30D158',
  greenTint: '#16331F',
  blue: '#0A84FF',
  blueTint: '#122942',
  red: '#FF453A',
  redTint: '#3B1917',
  orange: '#FF9F0A',
  tabBar: '#121214',
  white: '#FFFFFF',
};
