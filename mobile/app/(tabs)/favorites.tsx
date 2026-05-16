import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { api } from '../../src/api/client';
import type { Listing } from '../../src/api/types';
import { ListingCard } from '../../src/components/ListingCard';
import { LoadingView } from '../../src/components/LoadingView';
import { useAuth } from '../../src/hooks/useAuth';
import { colors, spacing } from '../../src/constants/theme';

export default function FavoritesScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setLoading(false);
        setItems([]);
        return;
      }
      setLoading(true);
      api
        .favorites()
        .then((data) => {
          const list = (data.results || []).map((f) => f.listing).filter(Boolean) as Listing[];
          setItems(list);
        })
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }, [user])
  );

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>Войдите, чтобы видеть избранное</Text>
        <Text style={styles.link} onPress={() => router.push('/auth/login')}>
          Войти
        </Text>
      </View>
    );
  }

  if (loading) return <LoadingView />;

  if (!items.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>Избранное пусто</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={items}
      keyExtractor={(i) => String(i.id)}
      renderItem={({ item }) => <ListingCard item={item} />}
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  msg: { fontSize: 16, color: colors.muted },
  link: { marginTop: spacing.md, fontSize: 16, color: colors.primary, fontWeight: '700' },
});
