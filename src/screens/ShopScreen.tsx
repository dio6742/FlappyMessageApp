import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button, Alert, FlatList } from 'react-native';
import { buy, fetchProducts, initIap, restore } from '../services/iap';
import { useEntitlements } from '../context/EntitlementsContext';

const ShopScreen: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { entitlements, markOwned } = useEntitlements();

  useEffect(() => {
    (async () => {
      try {
        await initIap();
        const prods = await fetchProducts();
        setProducts(prods);
      } catch (e) {
        Alert.alert('IAP Error', 'Failed to load products');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onBuy = async (productId: string) => {
    try {
      await buy(productId);
      await markOwned(productId);
      Alert.alert('Success', 'Purchase completed');
    } catch (e) {
      Alert.alert('Purchase Failed', 'Please try again later');
    }
  };

  const onRestore = async () => {
    try {
      const restored = await restore();
      for (const pid of restored) await markOwned(pid);
      Alert.alert('Restored', restored.join(', ') || 'Nothing restored');
    } catch (e) {
      Alert.alert('Restore Failed', 'Please try again later');
    }
  };

  const isOwned = (productId: string) => {
    if (productId.endsWith('.remove_ads')) return entitlements.removeAds;
    if (productId.endsWith('.theme_pack1')) return entitlements.themePack1;
    return false;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shop</Text>
      <Button title="Restore Purchases" onPress={onRestore} />
      {loading ? (
        <Text>Loading…</Text>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item: any) => item.productId}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemPrice}>{item.localizedPrice}</Text>
              <Button title={isOwned(item.productId) ? 'Owned' : 'Buy'} onPress={() => onBuy(item.productId)} disabled={isOwned(item.productId)} />
            </View>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderColor: '#eee', gap: 6 },
  itemTitle: { fontSize: 16, fontWeight: '600' },
  itemPrice: { fontSize: 14, color: '#666' },
});

export default ShopScreen; 