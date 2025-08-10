import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['flappymsg://'],
  config: {
    screens: {
      Home: 'home',
      Game: 'game',
      ComposeMessage: 'compose',
      Inbox: 'inbox',
      Outbox: 'outbox',
      Settings: 'settings',
      MessageDetail: 'message/:messageId',
      LockedMessage: 'locked/:messageId',
      Onboarding: 'onboarding',
    },
  },
}; 