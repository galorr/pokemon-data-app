import React from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { PokemonType } from '../types/pokemon';
import { COLORS } from '../constants/colors';
import { UI_STRINGS } from '../constants/translations';
import { usePokemonSearch } from '../hooks/usePokemonSearch';
import { PokemonCard } from '../components/PokemonCard';
import { TypeBadge } from '../components/TypeBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorView } from '../components/ErrorView';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const ALL_TYPES: PokemonType[] = [
  'fire', 'water', 'grass', 'electric', 'ice', 'fighting',
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock',
  'ghost', 'dragon', 'dark', 'steel', 'fairy', 'normal',
];

export function SearchScreen() {
  const navigation = useNavigation<Nav>();
  const {
    items,
    loading,
    loadingMore,
    searching,
    error,
    query,
    setQuery,
    selectedTypes,
    toggleType,
    loadMore,
    retry,
    hasMore,
  } = usePokemonSearch();

  if (loading && items.length === 0) return <LoadingSpinner />;
  if (error && items.length === 0) return <ErrorView message={error} onRetry={retry} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder={UI_STRINGS.searchPlaceholder}
          placeholderTextColor={COLORS.textSecondary}
          value={query}
          onChangeText={setQuery}
          textAlign="right"
        />
        {searching && (
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
            style={styles.searchSpinner}
          />
        )}
      </View>

      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>{UI_STRINGS.filterByType}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {ALL_TYPES.map((type) => (
            <TypeBadge
              key={type}
              type={type}
              size="md"
              selected={
                selectedTypes.length === 0 || selectedTypes.includes(type)
              }
              onPress={() => toggleType(type)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={items}
        numColumns={3}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <PokemonCard
            pokemon={item}
            onPress={() =>
              navigation.navigate('PokemonDetail', {
                pokemonId: item.id,
                pokemonNameHe: item.nameHe,
              })
            }
          />
        )}
        onEndReached={hasMore ? loadMore : undefined}
        onEndReachedThreshold={0.3}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              size="small"
              color={COLORS.primary}
              style={styles.footer}
            />
          ) : null
        }
        ListEmptyComponent={
          <Text style={styles.empty}>{UI_STRINGS.noResults}</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  searchSpinner: {
    marginStart: 8,
  },
  filterSection: {
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  filterLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    paddingBottom: 4,
  },
  grid: {
    paddingHorizontal: 8,
  },
  footer: {
    padding: 16,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 16,
    padding: 32,
  },
});
