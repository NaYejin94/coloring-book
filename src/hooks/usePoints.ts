import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const POINTS_KEY = 'app_total_points';
const COMPLETED_PAGES_KEY = 'app_completed_pages';

/** 그리드 열 수 기준으로 지급 캐시 계산 */
export function getPageCash(gridCols: number): number {
  if (gridCols <= 20) return 10;  // 소형 (20×20)
  if (gridCols <= 22) return 30;  // 중형
  return 50;                       // 대형 (25×25+)
}

export function usePoints() {
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(POINTS_KEY).then(val => {
      if (val) setTotalPoints(parseInt(val, 10));
    });
  }, []);

  /**
   * 도안 완성 시 캐시 지급.
   * 이미 완료한 도안이면 지급하지 않음 (중복 방지).
   * @returns earned: 지급된 캐시 (0이면 이미 완료)
   */
  const earnPoints = useCallback(async (
    pageId: string,
    gridCols: number,
  ): Promise<{ earned: number }> => {
    const completedJson = await AsyncStorage.getItem(COMPLETED_PAGES_KEY);
    const completed: string[] = completedJson ? JSON.parse(completedJson) : [];

    if (completed.includes(pageId)) {
      return { earned: 0 };
    }

    const earned = getPageCash(gridCols);
    const pointsJson = await AsyncStorage.getItem(POINTS_KEY);
    const current = pointsJson ? parseInt(pointsJson, 10) : 0;
    const newTotal = current + earned;

    await Promise.all([
      AsyncStorage.setItem(POINTS_KEY, String(newTotal)),
      AsyncStorage.setItem(COMPLETED_PAGES_KEY, JSON.stringify([...completed, pageId])),
    ]);

    setTotalPoints(newTotal);
    return { earned };
  }, []);

  /** 룰렛 보너스 등 추가 캐시 적립 */
  const addBonus = useCallback(async (amount: number): Promise<number> => {
    const pointsJson = await AsyncStorage.getItem(POINTS_KEY);
    const current = pointsJson ? parseInt(pointsJson, 10) : 0;
    const newTotal = current + amount;
    await AsyncStorage.setItem(POINTS_KEY, String(newTotal));
    setTotalPoints(newTotal);
    return newTotal;
  }, []);

  return { totalPoints, earnPoints, addBonus };
}
