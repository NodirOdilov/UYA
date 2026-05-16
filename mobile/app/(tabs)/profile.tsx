import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import { colors, spacing } from '../../src/constants/theme';

export default function ProfileScreen() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Загрузка…</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Uya Mobile</Text>
        <Text style={styles.muted}>Войдите в аккаунт платформы</Text>
        <Pressable style={styles.btn} onPress={() => router.push('/auth/login')}>
          <Text style={styles.btnText}>Войти</Text>
        </Pressable>
        <Pressable style={styles.btnOutline} onPress={() => router.push('/auth/register')}>
          <Text style={styles.btnOutlineText}>Регистрация</Text>
        </Pressable>
        <Text style={styles.demo}>Демо: demo@uya.uz / password123</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>
          {user.first_name} {user.last_name}
        </Text>
        <Text style={styles.email}>{user.email}</Text>
        {user.city ? <Text style={styles.muted}>{user.city}</Text> : null}
      </View>
      <Pressable style={styles.menuItem} onPress={() => router.push('/notifications')}>
        <Text style={styles.menuText}>Уведомления</Text>
      </Pressable>
      <Pressable style={styles.menuItem} onPress={() => router.push('/messages')}>
        <Text style={styles.menuText}>Сообщения</Text>
      </Pressable>
      <Pressable style={styles.menuItem} onPress={() => router.push('/submit')}>
        <Text style={styles.menuText}>Подать объявление</Text>
      </Pressable>
      <Pressable style={styles.btnOutline} onPress={logout}>
        <Text style={styles.btnOutlineText}>Выйти</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  email: { fontSize: 15, color: colors.muted, marginTop: 8 },
  muted: { fontSize: 14, color: colors.muted, marginTop: 4 },
  demo: { fontSize: 12, color: colors.muted, marginTop: spacing.lg, textAlign: 'center' },
  btn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: spacing.lg,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnOutline: {
    borderWidth: 1,
    borderColor: colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  btnOutlineText: { color: colors.primary, fontWeight: '700' },
  menuItem: {
    backgroundColor: colors.card,
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuText: { fontSize: 16, fontWeight: '600', color: colors.text },
});
