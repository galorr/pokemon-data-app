import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { EvolutionStage } from '../types/pokemon';
import { COLORS } from '../constants/colors';
import { ArrowIcon } from './Icons';

interface Props {
  chain: EvolutionStage[];
}

export function EvolutionChain({ chain }: Props) {
  if (chain.length <= 1) {
    return (
      <View style={styles.container}>
        <Text style={styles.noEvolution}>אין התפתחות</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {chain.map((stage, i) => (
        <React.Fragment key={stage.id}>
          <View style={styles.stage}>
            <Image source={{ uri: stage.spriteUrl }} style={styles.sprite} />
            <Text style={styles.name}>{stage.nameHe}</Text>
          </View>
          {i < chain.length - 1 && (
            <View style={styles.arrow}>
              <ArrowIcon size={20} color={COLORS.textSecondary} />
              {chain[i + 1].minLevel && (
                <Text style={styles.level}>רמה {chain[i + 1].minLevel}</Text>
              )}
            </View>
          )}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    flexWrap: 'wrap',
  },
  stage: {
    alignItems: 'center',
    marginHorizontal: 4,
  },
  sprite: {
    width: 72,
    height: 72,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
    textAlign: 'center',
  },
  arrow: {
    alignItems: 'center',
    marginHorizontal: 4,
  },
  arrowIcon: {
    marginBottom: 2,
  },
  level: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  noEvolution: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: 32,
  },
});
