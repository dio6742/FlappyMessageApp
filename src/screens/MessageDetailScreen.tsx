import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Button, Alert, Linking } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getMessageById, getRunStats, markMessageUnlocked } from '../services/storage';
import { Analytics } from '../services/analytics';
import type { Message } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'MessageDetail'>;

const MessageDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { messageId } = route.params;
  const [message, setMessage] = useState<Message | undefined>();
  const [best, setBest] = useState(0);

  useEffect(() => {
    (async () => {
      setMessage(await getMessageById(messageId));
      const run = await getRunStats();
      setBest(run.bestScore);
    })();
  }, [messageId]);

  const canUnlock = useMemo(() => {
    if (!message) return false;
    return best >= message.targetScore && message.status !== 'unlocked';
  }, [best, message]);

  const onUnlock = async () => {
    if (!message) return;
    if (!canUnlock) {
      Alert.alert('Locked', 'Reach the target score in game to unlock this message.');
      return;
    }
    await markMessageUnlocked(message.id);
    setMessage(await getMessageById(message.id));
    Analytics.unlockSuccess(message.id);
    Alert.alert('Unlocked', 'Message unlocked!');
  };

  if (!message) {
    return (
      <View style={styles.container}> 
        <Text>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Message</Text>
      <Text style={styles.meta}>Target: {message.targetScore} • Status: {message.status}</Text>
      <View style={styles.card}>
        <Text style={styles.content}>{message.status === 'unlocked' ? message.content : 'Locked. Play to unlock.'}</Text>
      </View>
      <Text style={styles.meta}>Your best score: {best}</Text>
      <View style={styles.row}>
        <Button title="Play" onPress={() => navigation.navigate('Game')} />
        <Button title="Unlock" onPress={onUnlock} disabled={!canUnlock} />
      </View>
      <Button title="Report" onPress={() => Linking.openURL(`mailto:support@flappymessage.app?subject=Report%20message%20${message.id}`)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  meta: { fontSize: 12, color: '#666' },
  card: { padding: 16, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee' },
  content: { fontSize: 16 },
  row: { flexDirection: 'row', gap: 12 },
});

export default MessageDetailScreen; 