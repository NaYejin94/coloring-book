import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ITEMS_KEY = 'app_item_inventory';

export interface Inventory {
  magnifier: number; // 힌트 (돋보기)
  bucket:    number; // 채우기 (페인트통)
  wand:      number; // 자동 완성 (마법지팡이)
}

const DEFAULT: Inventory = { magnifier: 0, bucket: 0, wand: 0 };

export function useItems() {
  const [inventory, setInventory] = useState<Inventory>(DEFAULT);

  useEffect(() => {
    AsyncStorage.getItem(ITEMS_KEY).then(val => {
      if (val) setInventory(JSON.parse(val));
    });
  }, []);

  const _save = async (next: Inventory) => {
    await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(next));
    setInventory(next);
  };

  /** 아이템 추가 (구매 시 호출) */
  const addItems = useCallback(async (updates: Partial<Inventory>) => {
    const stored = await AsyncStorage.getItem(ITEMS_KEY);
    const cur: Inventory = stored ? JSON.parse(stored) : { ...DEFAULT };
    await _save({
      magnifier: cur.magnifier + (updates.magnifier ?? 0),
      bucket:    cur.bucket    + (updates.bucket    ?? 0),
      wand:      cur.wand      + (updates.wand      ?? 0),
    });
  }, []);

  /** 아이템 1개 소모. 재고 있으면 true, 없으면 false */
  const consumeItem = useCallback(async (type: keyof Inventory): Promise<boolean> => {
    const stored = await AsyncStorage.getItem(ITEMS_KEY);
    const cur: Inventory = stored ? JSON.parse(stored) : { ...DEFAULT };
    if (cur[type] <= 0) return false;
    await _save({ ...cur, [type]: cur[type] - 1 });
    return true;
  }, []);

  return { inventory, addItems, consumeItem };
}
