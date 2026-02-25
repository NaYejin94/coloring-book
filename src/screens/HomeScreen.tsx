import React, { useMemo, useRef, useCallback, useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Pressable, Animated,
  StyleSheet, Dimensions, SafeAreaView,
  Platform, StatusBar, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PAGES } from '../pages';
import { PageMeta } from '../types';
import PixelGrid from '../components/PixelGrid';
import { useAllProgress, PageProgress } from '../hooks/useProgress';
import { useCustomPages } from '../hooks/useCustomPages';
import { usePoints } from '../hooks/usePoints';
import { useAttendance } from '../hooks/useAttendance';
import DailyModal from '../components/DailyModal';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
const CARD_SIZE  = (width - 48) / 2;
const THUMB_SIZE = CARD_SIZE - 24;

const CATEGORIES = ['전체', '동물', '풍경', '패턴', '캐릭터'];

interface Props {
  onSelectPage: (pageId: string) => void;
  refreshKey?: number;
  navHeight: number;
}

function Thumbnail({ item, progress }: { item: PageMeta; progress?: PageProgress }) {
  const cols     = item.grid[0]?.length ?? 1;
  const cellSize = THUMB_SIZE / cols;

  const filledCells = useMemo(() => {
    if (!progress || progress.status === 'unstarted') return {};
    if (progress.status === 'completed') {
      const filled: Record<string, boolean> = {};
      item.grid.forEach((row, r) =>
        row.forEach((v, c) => { if (v > 0) filled[`${r}_${c}`] = true; })
      );
      return filled;
    }
    return progress.filledCells;
  }, [item.grid, progress]);

  const displayMode = (!progress || progress.status === 'unstarted') ? 'grayscale' as const : 'normal' as const;

  return (
    <PixelGrid
      grid={item.grid}
      numberColors={item.numberColors}
      filledCells={filledCells}
      cellSize={cellSize}
      displayMode={displayMode}
    />
  );
}

function AnimatedCard({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const onPressIn = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, tension: 150, friction: 10 }).start();
  }, []);
  const onPressOut = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 150, friction: 10 }).start();
  }, []);

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress} style={{ flex: 1 }}>
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen({ onSelectPage, refreshKey, navHeight }: Props) {
  const { customPages } = useCustomPages(refreshKey);
  const allPages = useMemo(() => [...PAGES, ...customPages], [customPages]);
  const { progressMap } = useAllProgress(refreshKey, allPages);
  const { totalPoints } = usePoints();
  const { checkedInToday } = useAttendance();
  const [dailyVisible, setDailyVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState('전체');

  // 앱 시작 시 미출석이면 자동 모달
  useEffect(() => {
    if (!checkedInToday) {
      const t = setTimeout(() => setDailyVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, [checkedInToday]);

  const renderItem = ({ item }: { item: PageMeta }) => {
    const progress = progressMap[item.id];

    return (
      <View style={styles.cardWrapper}>
        <AnimatedCard onPress={() => onSelectPage(item.id)}>
          <View style={styles.thumb} pointerEvents="none">
            <Thumbnail item={item} progress={progress} />
            {progress?.status === 'completed' && (
              <View style={styles.completeBadge}>
                <MaterialCommunityIcons name="check-decagram" size={20} color="#D946EF" />
              </View>
            )}
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSubtitle}>{item.subtitle}</Text>

          {progress?.status === 'in_progress' && (
            <View style={styles.progressSection}>
              <View style={styles.miniProgressBar}>
                <View style={[styles.miniProgressFill, { width: `${progress.percentage}%` as any }]} />
              </View>
              <Text style={styles.progressLabel}>{progress.percentage}%</Text>
            </View>
          )}
          {progress?.status === 'completed' && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedLabel}>CLEAR</Text>
            </View>
          )}
          {(!progress || progress.status === 'unstarted') && (
            <View style={styles.newBadge}>
              <Text style={styles.newLabel}>NEW</Text>
            </View>
          )}
        </AnimatedCard>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>
        {/* 헤더 */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.appName}>힐링다이아</Text>
            <Text style={styles.appNameEmoji}>💎</Text>
          </View>
          <View style={styles.headerRight}>
            {/* 보유 캐시 */}
            <View style={styles.cashPill}>
              <MaterialCommunityIcons name="diamond-stone" size={13} color="#D97706" />
              <Text style={styles.cashPillText}>{totalPoints}C</Text>
            </View>
            {/* 출석체크 버튼 */}
            <TouchableOpacity
              onPress={() => setDailyVisible(true)}
              style={styles.dailyBtn}
            >
              <MaterialCommunityIcons
                name={checkedInToday ? 'calendar-check' : 'calendar-alert'}
                size={20}
                color={checkedInToday ? '#059669' : '#D97706'}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* 이벤트 배너 */}
        <LinearGradient
          colors={['#D946EF', '#C026D3']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.banner}
        >
          <View>
            <Text style={styles.bannerTag}>🎉 이벤트</Text>
            <Text style={styles.bannerTitle}>도안 완성하고 캐시 받기!</Text>
            <Text style={styles.bannerSub}>출석체크 · 퀘스트 · 황금보석으로 캐시 적립</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={28} color="rgba(255,255,255,0.6)" />
        </LinearGradient>

        {/* 카테고리 필터 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
          style={styles.categoryScroll}
        >
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.categoryChip, activeCategory === cat && styles.categoryChipActive]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[styles.categoryChipText, activeCategory === cat && styles.categoryChipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 도안 그리드 */}
        <FlatList
          data={allPages}
          keyExtractor={item => item.id}
          numColumns={2}
          renderItem={renderItem}
          contentContainerStyle={[styles.list, { paddingBottom: navHeight + 16 }]}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>

      <DailyModal visible={dailyVisible} onClose={() => setDailyVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FD',
  },
  safe: { flex: 1 },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    letterSpacing: -0.5,
  },
  appNameEmoji: {
    fontSize: 20,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cashPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  cashPillText: {
    color: '#D97706',
    fontSize: 13,
    fontWeight: '700',
  },
  dailyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 이벤트 배너
  banner: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 4,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerTag: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  bannerSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
  },

  // 카테고리 필터
  categoryScroll: {
    marginTop: 14,
  },
  categoryRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 4,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  categoryChipActive: {
    backgroundColor: '#D946EF',
    borderColor: '#D946EF',
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  categoryChipTextActive: {
    color: '#fff',
  },

  // 카드 그리드
  list: {
    paddingHorizontal: 10,
    paddingTop: 12,
  },
  cardWrapper: {
    flex: 1,
    margin: 5,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  thumb: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F8F9FA',
  },
  completeBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FDF4FF',
    borderRadius: 12,
    padding: 2,
  },
  cardTitle: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
  },
  cardSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
    width: '100%',
  },
  miniProgressBar: {
    flex: 1,
    height: 5,
    backgroundColor: '#FDF4FF',
    borderRadius: 3,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#D946EF',
    borderRadius: 3,
  },
  progressLabel: {
    color: '#D946EF',
    fontSize: 11,
    fontWeight: '700',
  },
  completedBadge: {
    marginTop: 8,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 20,
  },
  completedLabel: {
    color: '#D97706',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  newBadge: {
    marginTop: 8,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 20,
  },
  newLabel: {
    color: '#16A34A',
    fontSize: 10,
    fontWeight: '800',
  },
});
