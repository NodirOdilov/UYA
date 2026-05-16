import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { api } from '../../src/api/client';
import type { Listing } from '../../src/api/types';
import { ListingCard } from '../../src/components/ListingCard';
import { LoadingView } from '../../src/components/LoadingView';
import { colors, spacing } from '../../src/constants/theme';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [purpose, setPurpose] = useState<'ijara' | 'sotish' | ''>('');
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = () => {
    setLoading(true);
    setError(null);
    const params: Record<string, string | number> = { page_size: 20 };
    if (query.trim()) params.search = query.trim();
    if (purpose) params.purpose = purpose;
    api
      .listings(params)
      .then((data) => setItems(data.results || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextInput
          style={styles.input}
          placeholder="Район, улица, ключевые слова…"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={runSearch}
        />
        <View style={styles.chips}>
          <Chip label="Аренда" active={purpose === 'ijara'} onPress={() => setPurpose(purpose === 'ijara' ? '' : 'ijara')} />
          <Chip label="Продажа" active={purpose === 'sotish'} onPress={() => setPurpose(purpose === 'sotish' ? '' : 'sotish')} />
        </View>
        <Pressable style={styles.btn} onPress={runSearch}>
          <Text style={styles.btnText}>Найти</Text>
        </Pressable>
      </View>
      {loading ? <LoadingView /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => <ListingCard item={item} />}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filters: { padding: spacing.md, backgroundColor: colors.card, borderBottomWidth: 1, borderColor: colors.border },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', gap: 8, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  btn: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  list: { padding: spacing.md },
  error: { color: colors.danger, padding: spacing.md },
});
