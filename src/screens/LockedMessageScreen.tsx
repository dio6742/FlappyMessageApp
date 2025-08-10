import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getMessageById, getRunStats } from '../services/storage';
import type { Message } from '../types/models';
import { parseLockedPayloadLinkParam } from '../services/deeplink';

type Props = NativeStackScreenProps<RootStackParamList, 'LockedMessage'>;

const LockedMessageScreen: React.FC<Props> = ({ route, navigation }) => {
  const { messageId } = route.params || {};
  const [message, setMessage] = useState<Message | undefined>();
  const [best, setBest] = useState(0);

  useEffect(() => {
    (async () => {
      const run = await getRunStats();
      setBest(run.bestScore);

      if (messageId) {
        const found = await getMessageById(messageId);
        if (found) {
          setMessage(found);
          return;
        }
      }

      // Fallback: parse payload from query param 'm'
      // @ts-expect-error - param may be injected by linking
      const payloadB64 = route?.params?.m ?? undefined;
      const payload = parseLockedPayloadLinkParam(payloadB64);
      if (payload) {
        setMessage({
          id: 'payload',
          content: payload.content,
          targetScore: payload.targetScore,
          createdAt: payload.createdAt,
          status: run.bestScore >= payload.targetScore ? 'unlocked' : 'pending',
          fromDeviceId: 'external',
        });
      }
    })();
  }, [messageId, route]);

  if (!message) {
    return (
      <View style={styles.container}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const unlocked = message.status === 'unlocked';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Locked Message</Text>
      <Text style={styles.meta}>Target: {message.targetScore}</Text>
      <Text style={styles.meta}>Your best: {best}</Text>
      <View style={styles.card}>
        <Text style={styles.content}>{unlocked ? message.content : 'Locked. Play to unlock.'}</Text>
      </View>
      <Button title="Play" onPress={() => navigation.navigate('Game')} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  meta: { fontSize: 12, color: '#666' },
  card: { padding: 16, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee' },
  content: { fontSize: 16 },
});

export default LockedMessageScreen; 