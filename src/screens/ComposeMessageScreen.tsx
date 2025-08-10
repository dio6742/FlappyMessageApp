import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Button, Alert, KeyboardAvoidingView, Platform, Share } from 'react-native';
import { createMessage } from '../services/storage';
import { buildLockedPayloadLink } from '../services/deeplink';
import { Analytics } from '../services/analytics';

const MIN_SCORE = 5;
const MAX_SCORE = 50;

const ComposeMessageScreen: React.FC = () => {
  const [content, setContent] = useState('');
  const [targetScore, setTargetScore] = useState('10');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = useCallback(async () => {
    const trimmed = content.trim();
    const scoreNum = Number(targetScore);
    if (!trimmed) {
      Alert.alert('Validation', 'Message cannot be empty');
      return;
    }
    if (!Number.isFinite(scoreNum) || scoreNum < MIN_SCORE || scoreNum > MAX_SCORE) {
      Alert.alert('Validation', `Target score must be between ${MIN_SCORE} and ${MAX_SCORE}`);
      return;
    }
    try {
      setSubmitting(true);
      const msg = await createMessage({ content: trimmed, targetScore: scoreNum, fromDeviceId: 'local' });
      Analytics.messageCreated(msg.id, msg.targetScore);
      const link = buildLockedPayloadLink({ content: msg.content, targetScore: msg.targetScore, createdAt: msg.createdAt });
      await Share.share({ message: `Unlock my message by scoring ${msg.targetScore}! ${link}` });
      Analytics.linkShared(msg.id);
      Alert.alert('Created', `Message created with id: ${msg.id}`);
      setContent('');
      setTargetScore('10');
    } catch (e) {
      Alert.alert('Error', 'Failed to create message');
    } finally {
      setSubmitting(false);
    }
  }, [content, targetScore]);

  React.useEffect(() => {
    Analytics.composeOpen();
  }, []);

  return (
    <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Message (max 280)</Text>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Type your message..."
          style={styles.textArea}
          maxLength={280}
          multiline
        />
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Target Score ({MIN_SCORE}–{MAX_SCORE})</Text>
        <TextInput
          value={targetScore}
          onChangeText={setTargetScore}
          placeholder="10"
          keyboardType="number-pad"
          style={styles.input}
        />
      </View>
      <Button title={submitting ? 'Saving...' : 'Save & Get Link'} onPress={onSubmit} disabled={submitting} />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  section: { gap: 8 },
  label: { fontSize: 14, color: '#333' },
  textArea: {
    minHeight: 120,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
  },
  input: {
    height: 44,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
});

export default ComposeMessageScreen; 