import AsyncStorage from '@react-native-async-storage/async-storage';
import { PageMeta } from '../types';

const CUSTOM_PAGES_KEY = 'custom_pages_meta';

export async function loadCustomPages(): Promise<PageMeta[]> {
  const raw = await AsyncStorage.getItem(CUSTOM_PAGES_KEY);
  if (!raw) return [];
  try {
    const pages = JSON.parse(raw) as PageMeta[];
    // 구버전 커스텀 페이지에 theme/difficulty 기본값 보완
    return pages.map(p => ({
      ...p,
      theme:      p.theme      ?? '자연힐링',
      difficulty: p.difficulty ?? 'simple',
    }));
  } catch {
    return [];
  }
}

export async function saveCustomPage(page: PageMeta): Promise<void> {
  const existing = await loadCustomPages();
  const idx = existing.findIndex(p => p.id === page.id);
  if (idx >= 0) {
    existing[idx] = page;
  } else {
    existing.push(page);
  }
  await AsyncStorage.setItem(CUSTOM_PAGES_KEY, JSON.stringify(existing));
}

export async function deleteCustomPage(id: string): Promise<void> {
  const existing = await loadCustomPages();
  const filtered = existing.filter(p => p.id !== id);
  await AsyncStorage.setItem(CUSTOM_PAGES_KEY, JSON.stringify(filtered));
  await AsyncStorage.removeItem(`pixelgrid_${id}`);
}
