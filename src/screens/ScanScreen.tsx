import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Animated,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Tts from 'react-native-tts';
import { RootStackParamList } from '../navigation/types';
import { COLORS } from '../constants/colors';
import { UI_STRINGS, TYPE_NAMES_HE } from '../constants/translations';
import { PokemonSummary } from '../types/pokemon';
import { fetchPokemonById, toSummary } from '../api/pokemon';
import { ScanIcon, PokeballIcon, GalleryIcon } from '../components/Icons';
import { TypeBadge } from '../components/TypeBadge';
import { recognizePokemonFromImage } from '../utils/cardRecognition';
import { runBatchTest } from '../utils/batchTest';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type ScanState = 'idle' | 'scanning' | 'result';

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function ScanScreen() {
  const navigation = useNavigation<Nav>();
  const [scanState, setScanState] = useState<ScanState>('idle');

  // DEV-only: auto-run batch test on mount
  useEffect(() => {
    if (__DEV__) { runBatchTest(); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [pokemon, setPokemon] = useState<PokemonSummary | null>(null);
  const [error, setError] = useState(false);
  const [pickedImageUri, setPickedImageUri] = useState<string | null>(null);

  const cornerAnim = useRef(new Animated.Value(1)).current;
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const cornerAnimRef = useRef<Animated.CompositeAnimation | null>(null);
  const spinAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (scanState === 'scanning') {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(cornerAnim, {
            toValue: 1.1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(cornerAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      cornerAnimRef.current = pulse;
      pulse.start();

      const spin = Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        })
      );
      spinAnimRef.current = spin;
      spin.start();

      return () => {
        pulse.stop();
        spin.stop();
      };
    }

    if (scanState === 'result') {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [scanState, cornerAnim, spinAnim, fadeAnim]);

  const performScan = useCallback(async (imageUri: string) => {
    setError(false);
    setScanState('scanning');

    try {
      const recognition = await recognizePokemonFromImage(imageUri);
      if (!recognition) {
        Alert.alert(UI_STRINGS.scanNoRecognition);
        setScanState('idle');
        return;
      }
      const [raw] = await Promise.all([
        fetchPokemonById(recognition.englishName),
        delay(800),
      ]);
      setPokemon(toSummary(raw));
      setScanState('result');
    } catch (e) {
      console.log('[SCAN] error:', e instanceof Error ? e.message : String(e));
      setError(true);
      setScanState('idle');
    }
  }, []);

  const handleCamera = useCallback(async () => {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        cameraType: 'back',
      });

      if (result.didCancel || !result.assets?.length) return;

      const uri = result.assets[0].uri;
      if (uri) {
        setPickedImageUri(uri);
        performScan(uri);
      }
    } catch {
      Alert.alert(UI_STRINGS.scanCameraError);
    }
  }, [performScan]);

  const handlePickImage = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
      });

      if (result.didCancel || !result.assets?.length) return;

      const uri = result.assets[0].uri;
      if (uri) {
        setPickedImageUri(uri);
        performScan(uri);
      }
    } catch {
      Alert.alert(UI_STRINGS.scanGalleryError);
    }
  }, [performScan]);

  useEffect(() => {
    if (scanState === 'result' && pokemon) {
      const typeNames = pokemon.types
        .map((t) => TYPE_NAMES_HE[t] || t)
        .join(' ו');
      const text = `${pokemon.nameHe}, סוג ${typeNames}`;
      Tts.setDefaultEngine('com.google.android.tts')
        .catch(() => null)
        .then(() => Tts.setDefaultLanguage('he-IL'))
        .catch(() => null)
        .then(() => Tts.speak(text))
        .catch(() => {
          // TTS unavailable — fail silently
        });
    }
  }, [scanState, pokemon]);

  const handleReset = useCallback(() => {
    try { Tts.stop(); } catch { /* ignore */ }
    setPokemon(null);
    setError(false);
    setPickedImageUri(null);
    setScanState('idle');
  }, []);

  const handleFullDetails = useCallback(() => {
    if (pokemon) {
      navigation.navigate('PokemonDetail', {
        pokemonId: pokemon.id,
        pokemonNameHe: pokemon.nameHe,
      });
    }
  }, [navigation, pokemon]);


  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (scanState === 'result' && pokemon) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Animated.View style={[styles.resultContainer, { opacity: fadeAnim }]}>
          <Text style={styles.resultTitle}>{UI_STRINGS.scanResultTitle}</Text>

          <Image source={{ uri: pokemon.artworkUrl }} style={styles.artwork} />

          <Text style={styles.pokemonNameHe}>{pokemon.nameHe}</Text>
          <Text style={styles.pokemonNameEn}>{pokemon.nameEn}</Text>
          <Text style={styles.pokemonId}>
            #{String(pokemon.id).padStart(3, '0')}
          </Text>

          {pokemon.types.length > 0 && (
            <View style={styles.typesRow}>
              {pokemon.types.map((t) => (
                <TypeBadge key={t} type={t} size="md" />
              ))}
            </View>
          )}

          <TouchableOpacity
            style={styles.fullDetailsButton}
            onPress={handleFullDetails}
            activeOpacity={0.8}
          >
            <Text style={styles.fullDetailsText}>
              {UI_STRINGS.scanFullDetails}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.scanAgainButton}
            onPress={handleReset}
            activeOpacity={0.8}
          >
            <Text style={styles.scanAgainText}>{UI_STRINGS.scanAgain}</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.title}>{UI_STRINGS.scanTitle}</Text>
        <Text style={styles.instruction}>{UI_STRINGS.scanInstruction}</Text>

        <View style={styles.viewfinder}>
          <Animated.View
            style={[
              styles.cornerTL,
              scanState === 'scanning' && { transform: [{ scale: cornerAnim }] },
            ]}
          />
          <Animated.View
            style={[
              styles.cornerTR,
              scanState === 'scanning' && { transform: [{ scale: cornerAnim }] },
            ]}
          />
          <Animated.View
            style={[
              styles.cornerBL,
              scanState === 'scanning' && { transform: [{ scale: cornerAnim }] },
            ]}
          />
          <Animated.View
            style={[
              styles.cornerBR,
              scanState === 'scanning' && { transform: [{ scale: cornerAnim }] },
            ]}
          />

          {pickedImageUri && (
            <Image
              source={{ uri: pickedImageUri }}
              style={styles.pickedImage}
              resizeMode="cover"
            />
          )}

          {scanState === 'idle' && !pickedImageUri && (
            <ScanIcon size={48} color={COLORS.textSecondary} />
          )}

          {scanState === 'scanning' && (
            <View style={styles.scanningOverlay}>
              <Animated.View
                style={{ transform: [{ rotate: spinInterpolate }] }}
              >
                <PokeballIcon size={48} color={COLORS.primary} />
              </Animated.View>
              <Text style={styles.scanningText}>{UI_STRINGS.scanning}</Text>
            </View>
          )}
        </View>

        {error && (
          <Text style={styles.errorText}>{UI_STRINGS.scanError}</Text>
        )}

        <TouchableOpacity
          style={[
            styles.scanButton,
            scanState === 'scanning' && styles.scanButtonDisabled,
          ]}
          onPress={handleCamera}
          activeOpacity={0.8}
          disabled={scanState === 'scanning'}
        >
          <ScanIcon size={20} color={COLORS.white} />
          <Text style={styles.scanButtonText}>
            {UI_STRINGS.scanCameraButton}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.galleryButton,
            scanState === 'scanning' && styles.scanButtonDisabled,
          ]}
          onPress={handlePickImage}
          activeOpacity={0.8}
          disabled={scanState === 'scanning'}
        >
          <GalleryIcon size={20} color={COLORS.primary} />
          <Text style={styles.galleryButtonText}>
            {UI_STRINGS.scanFromGallery}
          </Text>
        </TouchableOpacity>

        {__DEV__ && (
          <TouchableOpacity
            style={styles.testButton}
            onPress={runBatchTest}
            activeOpacity={0.8}
          >
            <Text style={styles.testButtonText}>Run Tests (110 images)</Text>
          </TouchableOpacity>
        )}

      </View>
    </SafeAreaView>
  );
}

const CORNER_SIZE = 30;
const CORNER_WIDTH = 3;

const cornerBase = {
  position: 'absolute' as const,
  width: CORNER_SIZE,
  height: CORNER_SIZE,
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 8,
  },
  instruction: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 24,
  },
  viewfinder: {
    width: 200,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  cornerTL: {
    ...cornerBase,
    top: 0,
    left: 0,
    borderTopWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderColor: COLORS.primary,
  },
  cornerTR: {
    ...cornerBase,
    top: 0,
    right: 0,
    borderTopWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderColor: COLORS.primary,
  },
  cornerBL: {
    ...cornerBase,
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderColor: COLORS.primary,
  },
  cornerBR: {
    ...cornerBase,
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderColor: COLORS.primary,
  },
  pickedImage: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 4,
  },
  scanningOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 8,
    padding: 16,
  },
  scanningText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
    writingDirection: 'rtl',
  },
  errorText: {
    fontSize: 14,
    color: COLORS.primary,
    marginBottom: 16,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  scanButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  scanButtonDisabled: {
    opacity: 0.6,
  },
  scanButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    writingDirection: 'rtl',
  },
  galleryButton: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 12,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  galleryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    writingDirection: 'rtl',
  },
  resultContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 16,
  },
  artwork: {
    width: 180,
    height: 180,
    marginBottom: 16,
  },
  pokemonNameHe: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  pokemonNameEn: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    writingDirection: 'ltr',
    marginTop: 4,
  },
  pokemonId: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 12,
    writingDirection: 'ltr',
  },
  typesRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  fullDetailsButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 48,
    marginBottom: 12,
  },
  fullDetailsText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  scanAgainButton: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 48,
  },
  scanAgainText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  testButton: {
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 20,
  },
  testButtonText: {
    fontSize: 12,
    color: '#999',
  },
});
