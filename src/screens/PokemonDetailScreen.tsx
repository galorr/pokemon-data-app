import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { PokemonDetailScreenProps } from '../navigation/types';
import { usePokemonDetail } from '../hooks/usePokemonDetail';
import { COLORS, TYPE_COLORS } from '../constants/colors';
import { UI_STRINGS } from '../constants/translations';
import { TypeBadge } from '../components/TypeBadge';
import { StatBar } from '../components/StatBar';
import { EvolutionChain } from '../components/EvolutionChain';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorView } from '../components/ErrorView';

type TabKey = 'about' | 'stats' | 'evolution' | 'moves';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'about', label: UI_STRINGS.about },
  { key: 'stats', label: UI_STRINGS.stats },
  { key: 'evolution', label: UI_STRINGS.evolution },
  { key: 'moves', label: UI_STRINGS.moves },
];

export function PokemonDetailScreen({ route }: PokemonDetailScreenProps) {
  const { pokemonId } = route.params;
  const { pokemon, loading, error } = usePokemonDetail(pokemonId);
  const [activeTab, setActiveTab] = useState<TabKey>('about');

  if (loading) return <LoadingSpinner />;
  if (error || !pokemon) return <ErrorView message={error ?? undefined} />;

  const primaryColor = TYPE_COLORS[pokemon.types[0]] ?? COLORS.primary;

  return (
    <ScrollView style={styles.container}>
      {/* Hero */}
      <View style={[styles.hero, { backgroundColor: primaryColor + '25' }]}>
        <Image source={{ uri: pokemon.artworkUrl }} style={styles.artwork} />
        <Text style={styles.nameHe}>{pokemon.nameHe}</Text>
        <Text style={styles.nameEn}>{pokemon.nameEn}</Text>
        <View style={styles.typesRow}>
          {pokemon.types.map((t) => (
            <TypeBadge key={t} type={t} size="md" />
          ))}
        </View>
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={[
              styles.tab,
              activeTab === tab.key && { borderBottomColor: primaryColor },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && { color: primaryColor, fontWeight: '700' },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      <View style={styles.tabContent}>
        {activeTab === 'about' && <AboutTab pokemon={pokemon} />}
        {activeTab === 'stats' && <StatsTab pokemon={pokemon} primaryColor={primaryColor} />}
        {activeTab === 'evolution' && <EvolutionTab pokemon={pokemon} />}
        {activeTab === 'moves' && <MovesTab pokemon={pokemon} />}
      </View>
    </ScrollView>
  );
}

/* --- Tab Components --- */

function AboutTab({ pokemon }: { pokemon: NonNullable<ReturnType<typeof usePokemonDetail>['pokemon']> }) {
  return (
    <View>
      <InfoRow label={UI_STRINGS.height} value={`${pokemon.heightM} מ'`} />
      <InfoRow label={UI_STRINGS.weight} value={`${pokemon.weightKg} ק"ג`} />
      <InfoRow label={UI_STRINGS.species} value={pokemon.speciesGenus} />
      <InfoRow label={UI_STRINGS.abilities} value={pokemon.abilities.join(', ')} />
      {pokemon.flavorText !== '' && (
        <Text style={styles.flavor}>{pokemon.flavorText}</Text>
      )}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function StatsTab({
  pokemon,
  primaryColor,
}: {
  pokemon: NonNullable<ReturnType<typeof usePokemonDetail>['pokemon']>;
  primaryColor: string;
}) {
  const total = pokemon.stats.reduce((sum, s) => sum + s.value, 0);
  return (
    <View>
      {pokemon.stats.map((stat) => (
        <StatBar
          key={stat.nameEn}
          name={stat.nameHe}
          value={stat.value}
          color={primaryColor}
        />
      ))}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>{UI_STRINGS.total}</Text>
        <Text style={styles.totalValue}>{total}</Text>
      </View>
    </View>
  );
}

function EvolutionTab({ pokemon }: { pokemon: NonNullable<ReturnType<typeof usePokemonDetail>['pokemon']> }) {
  return <EvolutionChain chain={pokemon.evolutionChain} />;
}

function MovesTab({ pokemon }: { pokemon: NonNullable<ReturnType<typeof usePokemonDetail>['pokemon']> }) {
  if (pokemon.moves.length === 0) {
    return <Text style={styles.emptyText}>אין מהלכים</Text>;
  }

  return (
    <View>
      <View style={styles.moveHeader}>
        <Text style={[styles.moveCell, styles.moveNameCol]}>שם</Text>
        <Text style={[styles.moveCell, styles.moveLevelCol]}>רמה</Text>
        <Text style={[styles.moveCell, styles.movePowerCol]}>כוח</Text>
      </View>
      {pokemon.moves.map((move, i) => (
        <View key={`${move.nameEn}-${i}`} style={styles.moveRow}>
          <Text style={[styles.moveCell, styles.moveNameCol]} numberOfLines={1}>
            {move.nameEn}
          </Text>
          <Text style={[styles.moveCell, styles.moveLevelCol, { writingDirection: 'ltr' }]}>
            {move.learnedAtLevel}
          </Text>
          <Text style={[styles.moveCell, styles.movePowerCol, { writingDirection: 'ltr' }]}>
            {move.power ?? '-'}
          </Text>
        </View>
      ))}
    </View>
  );
}

/* --- Styles --- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  artwork: {
    width: 200,
    height: 200,
  },
  nameHe: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  nameEn: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  typesRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  tabContent: {
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.textPrimary,
    flexShrink: 1,
    textAlign: 'left',
  },
  flavor: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginTop: 16,
    lineHeight: 22,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  totalValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    writingDirection: 'ltr',
  },
  moveHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
    marginBottom: 4,
  },
  moveRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surface,
  },
  moveCell: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  moveNameCol: {
    flex: 2,
    textAlign: 'right',
  },
  moveLevelCol: {
    flex: 1,
    textAlign: 'center',
  },
  movePowerCol: {
    flex: 1,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    padding: 32,
  },
});
