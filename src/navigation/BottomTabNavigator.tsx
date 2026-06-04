import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { ScanScreen } from '../screens/ScanScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { CollectionScreen } from '../screens/CollectionScreen';
import { COLORS } from '../constants/colors';
import { UI_STRINGS } from '../constants/translations';
import { HomeIcon, ScanIcon, SearchIcon, CollectionIcon } from '../components/Icons';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const TAB_ICONS: Record<string, React.FC<{ size?: number; color?: string }>> = {
  Home: HomeIcon,
  Scan: ScanIcon,
  Search: SearchIcon,
  Collection: CollectionIcon,
};

const TAB_LABELS: Record<string, string> = {
  Home: UI_STRINGS.home,
  Scan: UI_STRINGS.scan,
  Search: UI_STRINGS.search,
  Collection: UI_STRINGS.collection,
};

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: insets.bottom || 8 }]}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const isScan = route.name === 'Scan';
        const IconComponent = TAB_ICONS[route.name];

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={[styles.tab, isScan && styles.scanTab]}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={TAB_LABELS[route.name]}
          >
            {isScan ? (
              <View style={styles.scanButton}>
                {IconComponent && <IconComponent size={24} color={COLORS.white} />}
              </View>
            ) : (
              <>
                <View style={{ opacity: isFocused ? 1 : 0.5 }}>
                  {IconComponent && (
                    <IconComponent
                      size={20}
                      color={isFocused ? COLORS.primary : COLORS.textSecondary}
                    />
                  )}
                </View>
                <Text style={[styles.label, isFocused && styles.labelFocused]}>
                  {TAB_LABELS[route.name]}
                </Text>
              </>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function BottomTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Scan" component={ScanScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Collection" component={CollectionScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  scanTab: {
    marginTop: -20,
  },
  scanButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  label: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  labelFocused: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
