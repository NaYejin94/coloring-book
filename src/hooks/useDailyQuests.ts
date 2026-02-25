import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEST_DATE_KEY     = 'quest_date';
const QUEST_PROGRESS_KEY = 'quest_progress';
const QUEST_CLAIMED_KEY  = 'quest_claimed';

export interface QuestDef {
  id: string;
  title: string;
  desc: string;
  icon: string;
  target: number;
  reward: number;
}

export const QUEST_LIST: QuestDef[] = [
  { id: 'complete_page', title: '도안 완성하기', desc: '도안 1개를 완성하세요',    icon: '🖼️', target: 1,   reward: 20 },
  { id: 'fill_gems',     title: '보석 채우기',   desc: '보석 100개를 채우세요',   icon: '💎', target: 100, reward: 10 },
  { id: 'catch_gem',     title: '황금 보석 잡기', desc: '황금 보석을 1개 잡으세요', icon: '✨', target: 1,   reward: 15 },
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

type ProgressMap = Record<string, number>;
type ClaimedMap  = Record<string, boolean>;

/** 날짜가 바뀌면 진행도/수령 초기화 */
async function ensureToday(): Promise<{ progress: ProgressMap; claimed: ClaimedMap }> {
  const today   = todayStr();
  const savedDate = await AsyncStorage.getItem(QUEST_DATE_KEY);
  if (savedDate !== today) {
    const fresh = { progress: {} as ProgressMap, claimed: {} as ClaimedMap };
    await AsyncStorage.multiSet([
      [QUEST_DATE_KEY,     today],
      [QUEST_PROGRESS_KEY, JSON.stringify(fresh.progress)],
      [QUEST_CLAIMED_KEY,  JSON.stringify(fresh.claimed)],
    ]);
    return fresh;
  }
  const [rawProgress, rawClaimed] = await AsyncStorage.multiGet([QUEST_PROGRESS_KEY, QUEST_CLAIMED_KEY]);
  return {
    progress: rawProgress[1] ? JSON.parse(rawProgress[1]) : {},
    claimed:  rawClaimed[1]  ? JSON.parse(rawClaimed[1])  : {},
  };
}

/** ColoringScreen 등 외부에서 직접 진행도 업데이트 */
export async function incrementQuestProgress(questId: string, amount: number): Promise<void> {
  const { progress } = await ensureToday();
  const quest = QUEST_LIST.find(q => q.id === questId);
  if (!quest) return;
  const current = progress[questId] ?? 0;
  if (current >= quest.target) return; // 이미 완료
  const updated = { ...progress, [questId]: Math.min(current + amount, quest.target) };
  await AsyncStorage.setItem(QUEST_PROGRESS_KEY, JSON.stringify(updated));
}

export function useDailyQuests() {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [claimed,  setClaimed]  = useState<ClaimedMap>({});

  const reload = useCallback(async () => {
    const result = await ensureToday();
    setProgress(result.progress);
    setClaimed(result.claimed);
  }, []);

  useEffect(() => { reload(); }, []);

  /** 퀘스트 보상 수령 */
  const claimReward = useCallback(async (questId: string): Promise<number> => {
    const { progress: currentProgress, claimed: currentClaimed } = await ensureToday();
    const quest = QUEST_LIST.find(q => q.id === questId);
    if (!quest) return 0;
    if (currentClaimed[questId]) return 0;
    if ((currentProgress[questId] ?? 0) < quest.target) return 0;

    const newClaimed = { ...currentClaimed, [questId]: true };
    await AsyncStorage.setItem(QUEST_CLAIMED_KEY, JSON.stringify(newClaimed));
    setClaimed(newClaimed);
    return quest.reward;
  }, []);

  return { progress, claimed, reload, claimReward };
}
