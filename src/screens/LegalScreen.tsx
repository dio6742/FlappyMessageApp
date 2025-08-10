import React from 'react';
import { View, Text, StyleSheet, Linking, Button } from 'react-native';

const PRIVACY_URL = 'https://example.com/privacy';
const TERMS_URL = 'https://example.com/terms';
const SUPPORT_EMAIL = 'support@flappymessage.app';

const LegalScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Legal</Text>
      <Text style={styles.text}>Review our Privacy Policy and Terms of Use.</Text>
      <Button title="Privacy Policy" onPress={() => Linking.openURL(PRIVACY_URL)} />
      <Button title="Terms of Use" onPress={() => Linking.openURL(TERMS_URL)} />
      <Button title="Contact Support" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  text: { fontSize: 14, color: '#333' },
});

export default LegalScreen; 