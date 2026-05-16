import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '../src/api/client';
import { useAuth } from '../src/hooks/useAuth';
import { colors, spacing } from '../src/constants/theme';
import { LoadingView } from '../src/components/LoadingView';

type NotificationItem = { id: number; title: string; body: string; is_read: boolean };

export default function NotificationsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.notifications();
      setItems(data.results || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      router.replace('/auth/login');
      return;
    }
    load();
  }, [user, load, router]);

  if (loading) return <LoadingView />;

  return (
    <View style={styles.container}>
      <Pressable style={styles.markAll} onPress={() => api.readAllNotifications().then(load)}>
        <Text style={styles.markAllText}>Отметить все прочитанными</Text>
      </Pressable>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text style={styles.empty}>Уведомлений нет</Text>}
        renderItem={({ item }) => (
          <View style={[styles.card, !item.is_read && styles.unread]}>
            <Text style={styles.title}>{item.title}</Text>
            {item.body ? <Text style={styles.body}>{item.body}</Text> : null}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  markAll: { alignSelf: 'flex-end', marginBottom: spacing.sm },
  markAllText: { color: colors.primary, fontWeight: '600' },
  card: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  unread: { borderLeftWidth: 4, borderLeftColor: colors.primary },
  title: { fontWeight: '700', color: colors.text },
  body: { color: colors.muted, marginTop: 4, fontSize: 14 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});
