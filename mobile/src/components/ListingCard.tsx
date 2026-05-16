import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import type { Listing } from '../api/types';
import { colors, spacing } from '../constants/theme';
import { listingMeta, listingPrice, purposeLabel } from '../utils/format';

type Props = { item: Listing };

export function ListingCard({ item }: Props) {
  return (
    <Link href={`/listing/${item.id}`} asChild>
      <Pressable style={styles.card}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]} />
        )}
        <View style={styles.body}>
          <Text style={styles.badge}>{purposeLabel(item.purpose)}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.price}>{listingPrice(item)}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {listingMeta(item)}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: '100%', height: 160 },
  placeholder: { backgroundColor: '#d1d5db' },
  body: { padding: spacing.md },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(45,157,143,0.15)',
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
    overflow: 'hidden',
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  price: { fontSize: 15, fontWeight: '600', color: colors.primary, marginBottom: 4 },
  meta: { fontSize: 13, color: colors.muted },
});
