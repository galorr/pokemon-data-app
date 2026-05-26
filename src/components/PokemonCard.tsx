import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { PokemonSummary } from '../types/pokemon';
import { TYPE_COLORS, COLORS } from '../constants/colors';
import { TypeBadge } from './TypeBadge';

interface Props {
  pokemon: PokemonSummary;
  onPress: () => void;
}

const CARD_MARGIN = 4;
const NUM_COLUMNS = 3;
const SCREEN_PADDING = 8;
const cardWidth =
  (Dimensions.get('window').width - SCREEN_PADDING * 2 - CARD_MARGIN * 2 * NUM_COLUMNS) /
  NUM_COLUMNS;

export function PokemonCard({ pokemon, onPress }: Props) {
  const bgColor = pokemon.types.length > 0
    ? (TYPE_COLORS[pokemon.types[0]] ?? COLORS.surface) + '30'
    : COLORS.surface;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: bgColor, width: cardWidth }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>
      <Image source={{ uri: pokemon.spriteUrl }} style={styles.sprite} />
      <Text style={styles.name} numberOfLines={1}>{pokemon.nameHe}</Text>
      {pokemon.types.length > 0 && (
        <View style={styles.types}>
          {pokemon.types.map((t) => (
            <TypeBadge key={t} type={t} size="sm" />
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: CARD_MARGIN,
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
  },
  id: {
    fontSize: 10,
    color: COLORS.textSecondary,
    alignSelf: 'flex-start',
    writingDirection: 'ltr',
  },
  sprite: {
    width: 72,
    height: 72,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginTop: 2,
  },
  types: {
    flexDirection: 'row',
    marginTop: 4,
    justifyContent: 'center',
  },
});
