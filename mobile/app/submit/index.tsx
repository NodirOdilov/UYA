import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';
import { colors, spacing } from '../../src/constants/theme';

export default function SubmitListingScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Войдите, чтобы разместить объявление</Text>
        <Pressable style={styles.btn} onPress={() => router.push('/auth/login')}>
          <Text style={styles.btnText}>Войти</Text>
        </Pressable>
      </View>
    );
  }

  const onSubmit = () => {
    Alert.alert(
      'Размещение объявления',
      'Полная форма подачи доступна на веб-сайте Uya. Мобильная подача будет добавлена в следующем обновлении API.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Новое объявление</Text>
      <Text style={styles.hint}>Черновик — отправка через веб или API v1</Text>
      <TextInput style={styles.input} placeholder="Заголовок" value={title} onChangeText={setTitle} />
      <TextInput
        style={styles.input}
        placeholder="Цена (сум)"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />
      <TextInput
        style={[styles.input, styles.area]}
        placeholder="Описание"
        multiline
        value={description}
        onChangeText={setDescription}
      />
      <Pressable style={styles.btn} onPress={onSubmit}>
        <Text style={styles.btnText}>Продолжить на сайте</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: 22, fontWeight: '800', color: colors.primary, marginBottom: 8 },
  hint: { color: colors.muted, marginBottom: spacing.lg, fontSize: 14 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    backgroundColor: colors.card,
  },
  area: { minHeight: 120, textAlignVertical: 'top' },
  btn: {
    backgroundColor: colors.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: { color: '#fff', fontWeight: '700' },
  muted: { color: colors.muted },
});
