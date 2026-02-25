import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PAGES } from '../pages';
import { PageMeta } from '../types';

export interface PageProgress {
  filledCells: Record<string, boolean>;
  filledCount: number;
  totalCells: number;
  percentage: number;
  status: 'unstarted' | 'in_progress' | 'completed';
}

export function useAllProgress(trigger?: number, pages?: PageMeta[]) {
  const [progressMap, setProgressMap] = useState<Record<string, PageProgress>>({});
  const [loading, setLoading] = useState(true);

  const loadProgress = useCallback(async () => {
    const map: Record<string, PageProgress> = {};

    for (const page of (pages ?? PAGES)) {
      let totalCells = 0;
      page.grid.forEach(row => row.forEach(v => { if (v > 0) totalCells++; }));

      const data = await AsyncStorage.getItem(`pixelgrid_${page.id}`);
      const filledCells: Record<string, boolean> = data ? JSON.parse(data) : {};
      const filledCount = Object.keys(filledCells).length;
      const percentage = totalCells > 0 ? Math.round((filledCount / totalCells) * 100) : 0;

      let status: PageProgress['status'] = 'unstarted';
      if (filledCount >= totalCells && totalCells > 0) status = 'completed';
      else if (filledCount > 0) status = 'in_progress';

      map[page.id] = { filledCells, filledCount, totalCells, percentage, status };
    }

    setProgressMap(map);
    setLoading(false);
  }, [pages]);

  useEffect(() => { loadProgress(); }, [loadProgress, trigger]);

  return { progressMap, loading, reload: loadProgress };
}
