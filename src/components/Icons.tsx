import React from 'react';
import { Text, StyleSheet } from 'react-native';

interface IconProps {
  size?: number;
  color?: string;
}

const styles = StyleSheet.create({
  icon: { textAlign: 'center' },
});

export function HomeIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'⌂'}</Text>;
}

export function ScanIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'⊙'}</Text>;
}

export function SearchIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'🔍'}</Text>;
}

export function CollectionIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'☰'}</Text>;
}

export function PokeballIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'◎'}</Text>;
}

export function ArrowIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'←'}</Text>;
}

export function GalleryIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'🖼'}</Text>;
}

export function BoltIcon({ size = 24, color = '#000' }: IconProps) {
  return <Text style={[styles.icon, { fontSize: size * 0.85, color }]}>{'⚡'}</Text>;
}
