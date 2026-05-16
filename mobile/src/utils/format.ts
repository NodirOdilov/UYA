import type { Listing } from '../api/types';

export function purposeLabel(purpose?: string): string {
  return purpose === 'sotish' ? 'Продажа' : 'Аренда';
}

export function listingPrice(item: Listing): string {
  return item.price_display || String(item.price ?? '—');
}

export function listingMeta(item: Listing): string {
  const parts: string[] = [];
  if (item.rooms) parts.push(`${item.rooms} комн.`);
  if (item.area) parts.push(`${item.area} м²`);
  if (item.district) parts.push(item.district);
  return parts.join(' · ');
}
