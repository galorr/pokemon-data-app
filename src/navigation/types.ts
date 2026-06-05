import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  BottomTabs: undefined;
  PokemonDetail: { pokemonId: number; pokemonNameHe: string };
};

export type BottomTabParamList = {
  Home: undefined;
  Scan: undefined;
  Search: undefined;
  Collection: undefined;
};

export type PokemonDetailScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'PokemonDetail'
>;
