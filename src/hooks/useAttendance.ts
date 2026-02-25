import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ATTENDANCE_KEY = 'attendance_data';

// 연속 출석 보상 (1~7일, 이후 7일 사이클 반복)
export const STREAK_REWARDS = [5, 8, 10, 12, 15, 18, 30];

interface AttendanceData {
  lastDate: string;   // 'YYYY-MM-DD'
  streak: number;     // 연속 출석 일수
  totalDays: number;  // 누적 출석 일수
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function useAttendance() {
  const [data, setData] = useState<AttendanceData | null>(null);
  const [checkedInToday, setCheckedInToday] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(ATTENDANCE_KEY).then(raw => {
      if (raw) {
        const parsed: AttendanceData = JSON.parse(raw);
        setData(parsed);
        setCheckedInToday(parsed.lastDate === todayStr());
      }
    });
  }, []);

  /**
   * 출석 체크. 이미 오늘 했으면 { reward: 0, alreadyDone: true } 반환.
   */
  const checkIn = useCallback(async (): Promise<{ reward: number; streak: number; alreadyDone: boolean }> => {
    const today = todayStr();
    const raw = await AsyncStorage.getItem(ATTENDANCE_KEY);
    const prev: AttendanceData = raw ? JSON.parse(raw) : { lastDate: '', streak: 0, totalDays: 0 };

    if (prev.lastDate === today) {
      return { reward: 0, streak: prev.streak, alreadyDone: true };
    }

    // 어제 출석했으면 streak 유지, 아니면 1로 리셋
    const newStreak = prev.lastDate === yesterdayStr() ? prev.streak + 1 : 1;
    const rewardIdx = (newStreak - 1) % STREAK_REWARDS.length;
    const reward    = STREAK_REWARDS[rewardIdx];

    const newData: AttendanceData = {
      lastDate:  today,
      streak:    newStreak,
      totalDays: prev.totalDays + 1,
    };

    await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(newData));
    setData(newData);
    setCheckedInToday(true);

    return { reward, streak: newStreak, alreadyDone: false };
  }, []);

  return { data, checkedInToday, checkIn };
}
