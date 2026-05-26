import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

interface Props {
  name: string;
  value: number;
  color?: string;
}

const MAX_STAT = 255;

export function StatBar({ name, value, color = COLORS.primary }: Props) {
  const ratio = Math.min(value / MAX_STAT, 1);

  return (
    <View style={styles.row}>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.barBg}>
        <View style={[styles.barFill, { width: `${ratio * 100}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    width: 90,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  barBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  value: {
    width: 35,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
});
