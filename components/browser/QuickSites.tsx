import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing, touch, type } from '../../constants/theme';
import { PressableScale } from '../ui';

const sites = [
  ['Pinterest', 'www.pinterest.com'], ['YouTube', 'm.youtube.com'], ['Instagram', 'www.instagram.com'],
  ['TikTok', 'www.tiktok.com'], ['Reddit', 'www.reddit.com'], ['X', 'x.com'],
] as const;

/** Local labels only. Visiting the start page never contacts any provider. */
export function QuickSites({ open }: { open: (url: string) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignSelf: 'stretch', marginTop: spacing.lg }}>
      <Text accessibilityRole="header" style={{ ...type.bodyStrong, color: colors.text, marginBottom: spacing.sm }}>Quick access</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {sites.map(([name, host]) => (
          <PressableScale key={host} accessibilityRole="button" accessibilityLabel={`Open ${name} in browser`}
            onPress={() => open(`https://${host}/`)} containerStyle={{ flexGrow: 1, flexBasis: '30%' }}
            style={{ minHeight: touch.min, padding: spacing.xs, alignItems: 'center', justifyContent: 'center',
              backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
            <Text style={{ ...type.bodyStrong, fontSize: type.size.sm, color: colors.accentText }}>{name}</Text>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}
