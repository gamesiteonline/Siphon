import React from 'react';
import { Text, useWindowDimensions } from 'react-native';
import { type } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export function Wordmark({ width }: { width?: number }) {
  const { colors } = useTheme();
  const { width: screenW } = useWindowDimensions();
  const w = width ?? Math.min(168, Math.round(screenW * 0.4));
  return (
    <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1}
      accessibilityRole="header" style={{ ...type.heading, color: colors.accentText, fontSize: w / 5 }}>
      Siphon
    </Text>
  );
}
