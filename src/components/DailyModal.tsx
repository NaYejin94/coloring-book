import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, ScrollView, Animated,
} from 'react-native';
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

  const streak      = data?.streak ?? 0;
  const rewardIdx   = (Math.max(streak - 1, 0)) % STREAK_REWARDS.length;
  const todayReward = STREAK_REWARDS[rewardIdx];

  const days = Array.from({ length: 7 }, (_, i) => {
    const dayNum  = i + 1;
    const reward  = STREAK_REWARDS[i];
    const isPast  = streak >= dayNum;
    const isToday = streak > 0 && i === (streak - 1) % 7;
    return { dayNum, reward, isPast, isToday };
  });

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>

          {/* 헤더 */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconWrap}>
                <MaterialCommunityIcons name="calendar-check" size={20} color="#9333EA" />
              </View>
              <Text style={styles.headerTitle}>출석체크 & 일일 퀘스트</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

            {/* ── 출석체크 ── */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>출석체크</Text>
                <View style={styles.streakBadge}>
                  <MaterialCommunityIcons name="fire" size={12} color="#F97316" />
                  <Text style={styles.streakBadgeText}>연속 {streak}일</Text>
                </View>
              </View>

              {/* 7일 달력 */}
              <View style={styles.calendarRow}>
                {days.map((d, i) => (
                  <View
                    key={i}
                    style={[
                      styles.dayCell,
                      d.isPast  && styles.dayCellPast,
                      d.isToday && styles.dayCellToday,
                    ]}
                  >
                    <Text style={[styles.dayNum, d.isPast && styles.dayNumPast]}>{d.dayNum}일</Text>
                    <Text style={[styles.dayReward, d.isPast && styles.dayRewardPast]}>+{d.reward}</Text>
                    {d.isPast ? (
                      <MaterialCommunityIcons name="check-circle" size={13} color="#9333EA" />
                    ) : (
                      <MaterialCommunityIcons name="circle-outline" size={13} color="#E2E8F0" />
                    )}
                  </View>
                ))}
              </View>

              {/* 체크인 버튼 / 완료 */}
              {checkInDone ? (
                <View style={styles.checkedInBox}>
                  <MaterialCommunityIcons name="check-decagram" size={18} color="#9333EA" />
                  <Text style={styles.checkedInText}>
                    오늘 출석 완료!{checkInReward > 0 ? `  +${checkInReward}C 지급됨` : ''}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity style={styles.checkInBtn} onPress={handleCheckIn}>
                  <MaterialCommunityIcons name="calendar-check" size={18} color="#fff" />
                  <Text style={styles.checkInBtnText}>출석 체크하기  +{todayReward}C</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* ── 일일 퀘스트 ── */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>일일 퀘스트</Text>
                <Text style={styles.resetHint}>매일 자정 초기화</Text>
              </View>

              {QUEST_LIST.map(quest => {
                const curr      = progress[quest.id] ?? 0;
                const done      = curr >= quest.target;
                const isClaimed = claimed[quest.id] ?? false;
                const pct       = Math.min((curr / quest.target) * 100, 100);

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
                        <Text style={styles.questProgressText}>{curr} / {quest.target}</Text>
                      </View>
                    </View>

                    {isClaimed ? (
                      <View style={styles.claimedBadge}>
                        <MaterialCommunityIcons name="check" size={12} color="#9333EA" />
                        <Text style={styles.claimedText}>완료</Text>
                      </View>
                    ) : done ? (
                      <TouchableOpacity style={styles.claimBtn} onPress={() => handleClaimQuest(quest.id)}>
                        <Text style={styles.claimBtnText}>+{quest.reward}C</Text>
                        <Text style={styles.claimBtnSub}>수령</Text>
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
              <View style={styles.cashCircle}>
                <Text style={styles.cashCircleText}>C</Text>
              </View>
              <Text style={styles.totalText}>보유 캐시</Text>
              <Text style={styles.totalNum}>{totalPoints.toLocaleString()}C</Text>
            </View>

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 28,
    maxHeight: '90%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 40,
    elevation: 20,
  },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: { padding: 20, gap: 20 },

  // 섹션
  section: { gap: 12 },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '800',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFF7ED',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  streakBadgeText: {
    color: '#F97316',
    fontSize: 11,
    fontWeight: '700',
  },
  resetHint: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },

  // 7일 달력
  calendarRow: {
    flexDirection: 'row',
    gap: 5,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 9,
    gap: 3,
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
  },
  dayCellPast: {
    backgroundColor: '#F3E8FF',
    borderColor: '#DDD6FE',
  },
  dayCellToday: {
    borderColor: '#9333EA',
    borderWidth: 2,
  },
  dayNum: {
    color: '#94A3B8',
    fontSize: 8,
    fontWeight: '700',
  },
  dayNumPast: { color: '#7E22CE' },
  dayReward: {
    color: '#CBD5E1',
    fontSize: 8,
    fontWeight: '600',
  },
  dayRewardPast: { color: '#9333EA' },

  // 체크인
  checkedInBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F3E8FF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  checkedInText: {
    color: '#7E22CE',
    fontSize: 14,
    fontWeight: '700',
  },
  checkInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#9333EA',
    borderRadius: 16,
    paddingVertical: 15,
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  checkInBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },

  // 퀘스트
  questCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    borderLeftWidth: 3,
    borderLeftColor: '#9333EA',
  },
  questCardClaimed: {
    opacity: 0.55,
    borderLeftColor: '#CBD5E1',
  },
  questLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  questIcon: { fontSize: 22 },
  questInfo: { flex: 1 },
  questTitle: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 1,
  },
  questTitleClaimed: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  questDesc: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 6,
  },
  questProgressBar: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 3,
  },
  questProgressFill: {
    height: '100%',
    backgroundColor: '#9333EA',
    borderRadius: 2,
  },
  questProgressText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  claimBtn: {
    backgroundColor: '#9333EA',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginLeft: 8,
  },
  claimBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
  claimBtnSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 9,
    fontWeight: '600',
  },
  claimedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F3E8FF',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 9,
    marginLeft: 8,
  },
  claimedText: {
    color: '#9333EA',
    fontSize: 11,
    fontWeight: '700',
  },
  rewardBadge: {
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  rewardBadgeText: {
    color: '#D97706',
    fontSize: 12,
    fontWeight: '700',
  },

  // 하단 캐시
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cashCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCircleText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
  },
  totalText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  totalNum: {
    color: '#0F172A',
    fontSize: 15,
    fontWeight: '900',
  },
});
