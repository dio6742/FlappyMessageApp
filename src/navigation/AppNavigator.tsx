import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import HomeScreen from '../screens/HomeScreen';
import GameScreen from '../screens/GameScreen';
import ComposeMessageScreen from '../screens/ComposeMessageScreen';
import LockedMessageScreen from '../screens/LockedMessageScreen';
import MessageDetailScreen from '../screens/MessageDetailScreen';
import InboxScreen from '../screens/InboxScreen';
import OutboxScreen from '../screens/OutboxScreen';
import SettingsScreen from '../screens/SettingsScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LegalScreen from '../screens/LegalScreen';
import ShopScreen from '../screens/ShopScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator initialRouteName="Home">
      <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'FlappyMessage' }} />
      <Stack.Screen name="Game" component={GameScreen} options={{ title: 'Game' }} />
      <Stack.Screen name="ComposeMessage" component={ComposeMessageScreen} options={{ title: 'Compose' }} />
      <Stack.Screen name="LockedMessage" component={LockedMessageScreen} options={{ title: 'Locked Message' }} />
      <Stack.Screen name="MessageDetail" component={MessageDetailScreen} options={{ title: 'Message' }} />
      <Stack.Screen name="Inbox" component={InboxScreen} options={{ title: 'Inbox' }} />
      <Stack.Screen name="Outbox" component={OutboxScreen} options={{ title: 'Outbox' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="Legal" component={LegalScreen} options={{ title: 'Legal' }} />
      <Stack.Screen name="Shop" component={ShopScreen} options={{ title: 'Shop' }} />
    </Stack.Navigator>
  );
};

export default AppNavigator; 