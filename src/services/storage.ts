import AsyncStorage from '@react-native-async-storage/async-storage';
import { Message, RunStats } from '../types/models';

const KEY_MESSAGES = 'fm_messages_v1';
const KEY_RUN = 'fm_run_v1';

function nowIso(): string {
  return new Date().toISOString();
}

function generateId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function getRunStats(): Promise<RunStats> {
  const json = await AsyncStorage.getItem(KEY_RUN);
  if (!json) return { bestScore: 0, lastScore: 0, updatedAt: nowIso() };
  try {
    return JSON.parse(json) as RunStats;
  } catch {
    return { bestScore: 0, lastScore: 0, updatedAt: nowIso() };
  }
}

export async function updateRunAfterGame(score: number): Promise<RunStats> {
  const prev = await getRunStats();
  const result: RunStats = {
    bestScore: Math.max(prev.bestScore, score),
    lastScore: score,
    updatedAt: nowIso(),
  };
  await AsyncStorage.setItem(KEY_RUN, JSON.stringify(result));
  return result;
}

export async function listMessages(): Promise<Message[]> {
  const json = await AsyncStorage.getItem(KEY_MESSAGES);
  if (!json) return [];
  try {
    const arr = JSON.parse(json) as Message[];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

async function saveMessages(all: Message[]): Promise<void> {
  await AsyncStorage.setItem(KEY_MESSAGES, JSON.stringify(all));
}

export async function createMessage(params: Omit<Message, 'id' | 'createdAt' | 'status'> & { content: string; targetScore: number }): Promise<Message> {
  const all = await listMessages();
  const msg: Message = {
    id: generateId(),
    content: params.content,
    targetScore: params.targetScore,
    createdAt: nowIso(),
    status: 'pending' as const,
    fromDeviceId: params.fromDeviceId,
  };
  all.push(msg);
  await saveMessages(all);
  return msg;
}

export async function getMessageById(id: string): Promise<Message | undefined> {
  const all = await listMessages();
  return all.find(m => m.id === id);
}

export async function markMessageUnlocked(id: string): Promise<void> {
  const all = await listMessages();
  const next = all.map(m => (m.id === id ? { ...m, status: 'unlocked' as const } : m));
  await saveMessages(next);
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEY_MESSAGES, KEY_RUN]);
} 