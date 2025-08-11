import React from 'react';
import { View, Text, StyleSheet, Button, Alert, Switch } from 'react-native';
import { clearAllData } from '../services/storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useSettings } from '../context/SettingsContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { settings, update } = useSettings();

  const onClear = async () => {
    Alert.alert('Confirm', 'Clear all local data?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear', style: 'destructive', onPress: async () => {
          await clearAllData();
          Alert.alert('Done', 'Data cleared');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.rowBetween}>
        <Text>Haptics</Text>
        <Switch value={settings.hapticsEnabled} onValueChange={(v) => update({ hapticsEnabled: v })} />
      </View>
      <Button title="Shop (IAP)" onPress={() => navigation.navigate('Shop')} />
      <Button title="Legal (Privacy, Terms, Support)" onPress={() => navigation.navigate('Legal')} />
      <Button title="Clear Local Data" onPress={onClear} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

export default SettingsScreen; 