import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TYPE_COLORS } from '../constants/colors';
import { TYPE_NAMES_HE } from '../constants/translations';

interface Props {
  type: string;
  size?: 'sm' | 'md';
  selected?: boolean;
  onPress?: () => void;
}

export function TypeBadge({ type, size = 'sm', selected, onPress }: Props) {
  const bgColor = TYPE_COLORS[type] ?? '#999';
  const isSmall = size === 'sm';
  const opacity = selected === undefined ? 1 : selected ? 1 : 0.4;

  const badge = (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bgColor,
          opacity,
          paddingHorizontal: isSmall ? 8 : 12,
          paddingVertical: isSmall ? 2 : 5,
          borderRadius: isSmall ? 4 : 8,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: isSmall ? 10 : 13 }]}>
        {TYPE_NAMES_HE[type] ?? type}
      </Text>
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{badge}</TouchableOpacity>;
  }

  return badge;
}

const styles = StyleSheet.create({
  badge: {
    marginEnd: 4,
    marginBottom: 4,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },
});
