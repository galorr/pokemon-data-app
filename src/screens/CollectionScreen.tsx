import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';
import { UI_STRINGS } from '../constants/translations';
import { CollectionIcon } from '../components/Icons';

export function CollectionScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <CollectionIcon size={64} color={COLORS.textSecondary} />
      </View>
      <Text style={styles.text}>{UI_STRINGS.collection}</Text>
      <Text style={styles.sub}>{UI_STRINGS.collectionPlaceholder}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  iconWrap: {
    marginBottom: 16,
  },
  text: {
    fontSize: 18,
    color: COLORS.textPrimary,
    fontWeight: '600',
    writingDirection: 'rtl',
  },
  sub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    writingDirection: 'rtl',
  },
});
