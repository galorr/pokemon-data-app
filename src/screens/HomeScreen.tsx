import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { COLORS } from '../constants/colors';
import { UI_STRINGS } from '../constants/translations';
import { PokemonSummary } from '../types/pokemon';
import { fetchPokemonList, toSummaryFromList } from '../api/pokemon';
import { BoltIcon, ScanIcon } from '../components/Icons';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const [featured, setFeatured] = useState<PokemonSummary[]>([]);

  useEffect(() => {
    fetchPokemonList(0, 12).then((data) => {
      setFeatured(data.results.map(toSummaryFromList));
    }).catch(() => { /* swallow – non-critical */ });
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{UI_STRINGS.appName}</Text>
          <View style={styles.titleIcon}>
            <BoltIcon size={28} color={COLORS.primary} />
          </View>
        </View>

        <Text style={styles.welcome}>{UI_STRINGS.welcome}</Text>
        <Text style={styles.subtitle}>{UI_STRINGS.subtitle}</Text>

        <TouchableOpacity
          style={styles.scanButton}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('BottomTabs', { screen: 'Scan' } as never)}
        >
          <ScanIcon size={28} color={COLORS.white} />
          <Text style={styles.scanText}>{UI_STRINGS.scanCard}</Text>
        </TouchableOpacity>

        {featured.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>פוקימונים פופולריים</Text>
            <FlatList
              data={featured}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <View style={styles.featuredCard}>
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('PokemonDetail', {
                        pokemonId: item.id,
                        pokemonNameHe: item.nameHe,
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <Image source={{ uri: item.spriteUrl }} style={styles.featuredSprite} />
                    <Text style={styles.featuredName}>{item.nameHe}</Text>
                    <Text style={styles.featuredId}>
                      #{String(item.id).padStart(3, '0')}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
  },
  titleIcon: {
    marginStart: 8,
  },
  welcome: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  scanButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    minHeight: 72,
  },
  scanIconWrap: {
    marginEnd: 12,
  },
  scanText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'right',
    marginBottom: 12,
  },
  featuredCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginEnd: 12,
    alignItems: 'center',
    width: 100,
  },
  featuredSprite: {
    width: 64,
    height: 64,
  },
  featuredName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
    textAlign: 'center',
  },
  featuredId: {
    fontSize: 10,
    color: COLORS.textSecondary,
    writingDirection: 'ltr',
    textAlign: 'center',
  },
});
