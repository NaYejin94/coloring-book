import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, ScrollView, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAttendance, STREAK_REWARDS } from '../hooks/useAttendance';
import { useDailyQuests, QUEST_LIST } from '../hooks/useDailyQuests';
import { usePoints } from '../hooks/usePoints';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function DailyModal({ visible, onClose }: Props) {
  const { data, checkedInToday, checkIn } = useAttendance();
  const { progress, claimed, reload, claimReward } = useDailyQuests();
  const { addBonus, totalPoints } = usePoints();

  const [checkInReward, setCheckInReward] = useState(0);
  const [checkInDone,   setCheckInDone]   = useState(false);
  const [claimedAnim]                     = useState(new Animated.Value(1));

  useEffect(() => {
    if (visible) {
      reload();
      setCheckInReward(0);
      setCheckInDone(checkedInToday);
    }
  }, [visible, checkedInToday]);

  const handleCheckIn = async () => {
    const result = await checkIn();
    if (!result.alreadyDone) {
      await addBonus(result.reward);
      setCheckInReward(result.reward);
    }
    setCheckInDone(true);
  };

  const handleClaimQuest = async (questId: string) => {
    const reward = await claimReward(questId);
    if (reward > 0) {
      await addBonus(reward);
      Animated.sequence([
        Animated.timing(claimedAnim, { toValue: 1.2, duration: 150, useNativeDriver: true }),
        Animated.timing(claimedAnim, { toValue: 1,   duration: 150, useNativeDriver: true }),
      ]).start();
      reload();
    }
  };

  const streak     = data?.streak ?? 0;
  const rewardIdx  = (Math.max(streak - 1, 0)) % STREAK_REWARDS.length;
  const todayReward = STREAK_REWARDS[rewardIdx];

  // 7칸 달력: 현재 streak 기준
  const days = Array.from({ length: 7 }, (_, i) => {
    const dayNum   = i + 1;
    const reward   = STREAK_REWARDS[i];
    const isPast   = streak >= dayNum;
    const isToday  = streak % 7 === i + 1 || (streak > 0 && i === (streak - 1) % 7);
    const isFuture = !isPast;
    return { dayNum, reward, isPast, isToday, isFuture };
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <LinearGradient colors={['#1e1b4b', '#0f0c29']} style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>📅 출석체크 & 일일 퀘스트</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={22} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>

            {/* ── 출석체크 ── */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🗓️ 출석체크</Text>
              <Text style={styles.streakText}>
                연속 출석 <Text style={styles.streakNum}>{streak}일</Text>
              </Text>

              {/* 7일 달력 */}
              <View style={styles.calendarRow}>
                {days.map((d, i) => (
                  <View key={i} style={[styles.dayCell, d.isPast && styles.dayCellPast, d.isToday && styles.dayCellToday]}>
                    <Text style={[styles.dayNum, d.isPast && styles.dayNumPast]}>{d.dayNum}일</Text>
                    <Text style={[styles.dayReward, d.isPast && styles.dayRewardPast]}>+{d.reward}C</Text>
                    {d.isPast && (
                      <MaterialCommunityIcons name="check-circle" size={14} color="#34d399" style={{ marginTop: 2 }} />
                    )}
                  </View>
                ))}
              </View>

              {/* 오늘 보상 표시 / 체크인 버튼 */}
              {checkInDone ? (
                <View style={styles.checkedInBox}>
                  <MaterialCommunityIcons name="check-decagram" size={20} color="#34d399" />
                  <Text style={styles.checkedInText}>
                    오늘 출석 완료!
                    {checkInReward > 0 ? `  +${checkInReward}C 지급됨` : ''}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity style={styles.checkInBtn} onPress={handleCheckIn}>
                  <Text style={styles.checkInBtnText}>✅ 출석 체크하기  +{todayReward}C</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* ── 일일 퀘스트 ── */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📋 일일 퀘스트</Text>
              <Text style={styles.questResetText}>매일 자정에 초기화돼요</Text>

              {QUEST_LIST.map(quest => {
                const curr    = progress[quest.id] ?? 0;
                const done    = curr >= quest.target;
                const isClaimed = claimed[quest.id] ?? false;
                const pct     = Math.min((curr / quest.target) * 100, 100);

                return (
                  <View key={quest.id} style={[styles.questCard, isClaimed && styles.questCardClaimed]}>
                    <View style={styles.questLeft}>
                      <Text style={styles.questIcon}>{quest.icon}</Text>
                      <View style={styles.questInfo}>
                        <Text style={[styles.questTitle, isClaimed && styles.questTitleClaimed]}>
                          {quest.title}
                        </Text>
                        <Text style={styles.questDesc}>{quest.desc}</Text>
                        <View style={styles.questProgressBar}>
                          <View style={[styles.questProgressFill, { width: `${pct}%` as any }]} />
                        </View>
                        <Text style={styles.questProgressText}>
                          {curr} / {quest.target}
                        </Text>
                      </View>
                    </View>

                    {isClaimed ? (
                      <View style={styles.claimedBadge}>
                        <Text style={styles.claimedText}>완료</Text>
                      </View>
                    ) : done ? (
                      <TouchableOpacity
                        style={styles.claimBtn}
                        onPress={() => handleClaimQuest(quest.id)}
                      >
                        <Text style={styles.claimBtnText}>+{quest.reward}C{'\n'}수령</Text>
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.rewardBadge}>
                        <Text style={styles.rewardBadgeText}>+{quest.reward}C</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* 보유 캐시 */}
            <View style={styles.totalRow}>
              <MaterialCommunityIcons name="diamond-stone" size={16} color="#fbbf24" />
              <Text style={styles.totalText}>보유 캐시: {totalPoints}C</Text>
            </View>

          </ScrollView>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: { padding: 4 },

  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#a78bfa',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },

  // 출석
  streakText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    marginBottom: 10,
  },
  streakNum: {
    color: '#fbbf24',
    fontWeight: '700',
  },
  calendarRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 14,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  dayCellPast: {
    backgroundColor: 'rgba(52,211,153,0.12)',
    borderColor: 'rgba(52,211,153,0.4)',
  },
  dayCellToday: {
    borderColor: '#a78bfa',
    borderWidth: 2,
    backgroundColor: 'rgba(167,139,250,0.1)',
  },
  dayNum: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 9,
    fontWeight: '600',
  },
  dayNumPast: { color: '#34d399' },
  dayReward: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 9,
    marginTop: 2,
  },
  dayRewardPast: { color: '#fbbf24' },

  checkedInBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(52,211,153,0.1)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
  },
  checkedInText: {
    color: '#34d399',
    fontSize: 14,
    fontWeight: '600',
  },
  checkInBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  checkInBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // 퀘스트
  questResetText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    marginBottom: 10,
    marginTop: -6,
  },
  questCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#7c3aed',
  },
  questCardClaimed: {
    opacity: 0.5,
  },
  questLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  questIcon: { fontSize: 24 },
  questInfo: { flex: 1 },
  questTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  questTitleClaimed: {
    textDecorationLine: 'line-through',
    color: 'rgba(255,255,255,0.4)',
  },
  questDesc: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    marginBottom: 6,
  },
  questProgressBar: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 3,
  },
  questProgressFill: {
    height: '100%',
    backgroundColor: '#a78bfa',
    borderRadius: 3,
  },
  questProgressText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
  },
  claimBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginLeft: 8,
  },
  claimBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  claimedBadge: {
    backgroundColor: 'rgba(52,211,153,0.15)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginLeft: 8,
  },
  claimedText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '600',
  },
  rewardBadge: {
    backgroundColor: 'rgba(251,191,36,0.1)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginLeft: 8,
  },
  rewardBadgeText: {
    color: '#fbbf24',
    fontSize: 12,
    fontWeight: '600',
  },

  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    marginTop: 4,
  },
  totalText: {
    color: '#fbbf24',
    fontSize: 14,
    fontWeight: '600',
  },
});
