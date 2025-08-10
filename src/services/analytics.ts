type AnalyticsParams = Record<string, string | number | boolean | undefined>;

export function logEvent(eventName: string, params?: AnalyticsParams) {
  // Placeholder: integrate real analytics SDK later
  // eslint-disable-next-line no-console
  console.log(`[analytics] ${eventName}`, params ?? {});
}

export const Analytics = {
  appOpen: () => logEvent('app_open'),
  startGame: () => logEvent('start_game'),
  endGame: (score: number) => logEvent('end_game', { score }),
  scorePoint: (score: number) => logEvent('score_point', { score }),
  composeOpen: () => logEvent('compose_open'),
  messageCreated: (messageId: string, target: number) => logEvent('message_created', { messageId, target }),
  linkShared: (messageId: string) => logEvent('link_shared', { messageId }),
  deepLinkOpened: (messageId?: string) => logEvent('deep_link_opened', { messageId }),
  unlockSuccess: (messageId: string) => logEvent('unlock_success', { messageId }),
}; 