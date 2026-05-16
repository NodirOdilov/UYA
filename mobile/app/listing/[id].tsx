import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { api } from '../../src/api/client';
import type { Listing } from '../../src/api/types';
import { LoadingView } from '../../src/components/LoadingView';
import { useAuth } from '../../src/hooks/useAuth';
import { colors, spacing } from '../../src/constants/theme';
import { listingMeta, listingPrice, purposeLabel } from '../../src/utils/format';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [item, setItem] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [favMsg, setFavMsg] = useState<string | null>(null);

  useEffect(() => {
    const lid = Number(id);
    if (!lid) return;
    api
      .listing(lid)
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleFav = async () => {
    if (!user || !item) return;
    try {
      const res = await api.toggleFavorite(item.id);
      setFavMsg(res.favorited ? 'В избранном' : 'Убрано');
    } catch {
      setFavMsg('Ошибка');
    }
  };

  if (loading) return <LoadingView />;
  if (!item) {
    return (
      <View style={styles.center}>
        <Text>Объявление не найдено</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {item.image_url ? (
        <Image source={{ uri: item.image_url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}
      <View style={styles.body}>
        <Text style={styles.badge}>{purposeLabel(item.purpose)}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.price}>{listingPrice(item)}</Text>
        <Text style={styles.meta}>{listingMeta(item)}</Text>
        {item.description ? (
          <Text style={styles.desc}>{item.description}</Text>
        ) : null}
        {user ? (
          <Pressable style={styles.btn} onPress={toggleFav}>
            <Text style={styles.btnText}>Избранное</Text>
          </Pressable>
        ) : null}
        {favMsg ? <Text style={styles.favMsg}>{favMsg}</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: 240 },
  placeholder: { backgroundColor: '#d1d5db' },
  body: { padding: spacing.lg },
  badge: { color: colors.primary, fontWeight: '700', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.primary, marginTop: 8 },
  meta: { fontSize: 14, color: colors.muted, marginTop: 8 },
  desc: { fontSize: 15, color: colors.text, marginTop: spacing.md, lineHeight: 22 },
  btn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },
  favMsg: { textAlign: 'center', marginTop: 8, color: colors.muted },
});
