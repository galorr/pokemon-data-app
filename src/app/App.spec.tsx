/* eslint-disable import/first */
import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
}));
jest.mock('../navigation/RootNavigator', () => ({
  RootNavigator: () => {
    const { Text } = require('react-native');
    return <Text>Navigator</Text>;
  },
}));

import App from './App';

test('renders without crashing', () => {
  const { getByText } = render(<App />);
  expect(getByText('Navigator')).toBeTruthy();
});
