import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Button, ScrollView, Animated, Easing } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1.0, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>FlappyMessage</Text>
      <View style={styles.section}>
        <Animated.View style={{ transform: [{ scale: pulse }] }}>
          <Button testID="btn-play" title="Play Game" onPress={() => navigation.navigate('Game')} />
        </Animated.View>
      </View>
      <View style={styles.section}>
        <Button testID="btn-compose" title="Compose Message" onPress={() => navigation.navigate('ComposeMessage')} />
      </View>
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <Button testID="btn-inbox" title="Inbox" onPress={() => navigation.navigate('Inbox')} />
        </View>
        <View style={styles.rowItem}>
          <Button testID="btn-outbox" title="Outbox" onPress={() => navigation.navigate('Outbox')} />
        </View>
      </View>
      <View style={styles.section}>
        <Button testID="btn-settings" title="Settings" onPress={() => navigation.navigate('Settings')} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  section: {
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  rowItem: {
    flex: 1,
  },
});

export default HomeScreen; 