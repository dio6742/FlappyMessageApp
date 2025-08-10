import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  Game: undefined;
  ComposeMessage: undefined;
  LockedMessage: { messageId?: string; targetScore?: number } | undefined;
  MessageDetail: { messageId: string };
  Inbox: undefined;
  Outbox: undefined;
  Settings: undefined;
  Legal: undefined;
  Shop: undefined;
  // If nesting other navigators later, use: SomeTab: NavigatorScreenParams<SomeTabParamList>
}; 