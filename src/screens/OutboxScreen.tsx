import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { listMessages } from '../services/storage';
import type { Message } from '../types/models';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Outbox'>;

const OutboxScreen: React.FC<Props> = ({ navigation }) => {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      setMessages(await listMessages());
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.item} onPress={() => navigation.navigate('MessageDetail', { messageId: item.id })}>
            <Text numberOfLines={1} style={styles.itemTitle}>{item.content}</Text>
            <Text style={styles.itemMeta}>Target: {item.targetScore} • Status: {item.status}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No messages yet</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 12, gap: 8 },
  item: { padding: 12, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee' },
  itemTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  itemMeta: { fontSize: 12, color: '#666' },
  empty: { padding: 24, textAlign: 'center', color: '#666' },
});

export default OutboxScreen; 