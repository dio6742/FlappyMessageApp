export type MessageStatus = 'pending' | 'unlocked';

export type Message = {
  id: string;
  content: string;
  targetScore: number;
  createdAt: string; // ISO string
  status: MessageStatus;
  fromDeviceId: string; // simplified: local device id string
};

export type RunStats = {
  bestScore: number;
  lastScore: number;
  updatedAt: string; // ISO
};

export type InboxItem = {
  id: string; // messageId
  status: MessageStatus;
  unlockedAt?: string;
}; 