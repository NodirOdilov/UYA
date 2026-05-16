import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { api } from '../../src/api/client';
import type { Listing } from '../../src/api/types';
import { ListingCard } from '../../src/components/ListingCard';
import { LoadingView } from '../../src/components/LoadingView';
import { colors, spacing } from '../../src/constants/theme';

export default function HomeScreen() {
  const [items, setItems] = useState<Listing[]>([]);
  const [stats, setStats] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.featured(10), api.stats()])
      .then(([featured, s]) => {
        setItems(featured);
        setStats(s.active_listings);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingView />;

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.logo}>Uya</Text>
        <Text style={styles.sub}>Жильё без посредников · v2.3</Text>
        {stats != null && (
          <Text style={styles.stats}>{stats.toLocaleString()} активных объявлений</Text>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => <ListingCard item={item} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.section}>Рекомендуемые</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  logo: { fontSize: 28, fontWeight: '800', color: '#fff' },
  sub: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 4 },
  stats: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 8 },
  section: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  list: { padding: spacing.md },
  error: { color: colors.danger, padding: spacing.md },
});
