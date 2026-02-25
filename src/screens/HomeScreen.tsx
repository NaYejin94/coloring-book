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
import { useBookmarks } from '../hooks/useBookmarks';
import DailyModal from '../components/DailyModal';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
// 목업과 동일: px-5(20px) 양쪽 + gap-4(16px) = 56px
const CARD_SIZE  = (width - 56) / 2;
const THUMB_SIZE = CARD_SIZE - 20; // 카드 내부 패딩 10px 양쪽

// 카드 썸네일 배경색 (목업처럼 각 카드마다 다른 색)
const THUMB_BG_COLORS = ['#FFF7ED', '#FDF2F8', '#EFF6FF', '#F0FDF4', '#FFFBEB', '#F5F3FF'];

interface Props {
  onSelectPage: (pageId: string) => void;
  refreshKey?: number;
  navHeight: number;
}

function Thumbnail({ item, progress, bgColor }: { item: PageMeta; progress?: PageProgress; bgColor: string }) {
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
    <View style={[styles.thumbBg, { backgroundColor: bgColor }]}>
      <PixelGrid
        grid={item.grid}
        numberColors={item.numberColors}
        filledCells={filledCells}
        cellSize={cellSize}
        displayMode={displayMode}
      />
    </View>
  );
}

function AnimatedCard({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const onPressIn  = useCallback(() => Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, tension: 150, friction: 10 }).start(), []);
  const onPressOut = useCallback(() => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true, tension: 150, friction: 10 }).start(), []);
  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress} style={{ flex: 1 }}>
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const CATEGORIES = [
  { label: '전체',   icon: 'view-grid-outline'  },
  { label: '인기',   icon: 'fire'               },
  { label: '신규',   icon: 'clock-outline'      },
  { label: '북마크', icon: 'heart-outline'      },
];

export default function HomeScreen({ onSelectPage, refreshKey, navHeight }: Props) {
  const { customPages } = useCustomPages(refreshKey);
  const allPages = useMemo(() => [...PAGES, ...customPages], [customPages]);
  const { progressMap } = useAllProgress(refreshKey, allPages);
  const { totalPoints } = usePoints();
  const { checkedInToday } = useAttendance();
  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();
  const [dailyVisible, setDailyVisible] = useState(false);
  const [activeCat, setActiveCat] = useState(0);

  const filteredPages = useMemo(() => {
    switch (activeCat) {
      case 1: // 인기: 진행 중 + 완성
        return allPages.filter(p => {
          const s = progressMap[p.id]?.status;
          return s === 'in_progress' || s === 'completed';
        });
      case 2: // 신규: 미시작
        return allPages.filter(p => {
          const s = progressMap[p.id]?.status;
          return !s || s === 'unstarted';
        });
      case 3: // 북마크
        return allPages.filter(p => bookmarks.has(p.id));
      default: // 전체
        return allPages;
    }
  }, [activeCat, allPages, progressMap, bookmarks]);

  useEffect(() => {
    if (!checkedInToday) {
      const t = setTimeout(() => setDailyVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, [checkedInToday]);

  const renderItem = ({ item, index }: { item: PageMeta; index: number }) => {
    const progress = progressMap[item.id];
    const bgColor  = THUMB_BG_COLORS[index % THUMB_BG_COLORS.length];
    const pct      = progress?.percentage ?? 0;
    const bookmarked = isBookmarked(item.id);

    return (
      <View style={styles.cardWrapper}>
        <AnimatedCard onPress={() => onSelectPage(item.id)}>
          {/* 정사각형 썸네일 */}
          <View style={styles.thumbWrap} pointerEvents="none">
            <Thumbnail item={item} progress={progress} bgColor={bgColor} />
            {/* 진행률 뱃지 */}
            {pct > 0 && pct < 100 && (
              <View style={styles.pctBadge}>
                <Text style={styles.pctBadgeText}>{pct}%</Text>
              </View>
            )}
            {progress?.status === 'completed' && (
              <View style={styles.clearBadge}>
                <MaterialCommunityIcons name="check-circle" size={14} color="#fff" />
              </View>
            )}
          </View>

          <View style={styles.cardBody}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
              <TouchableOpacity
                onPress={() => toggleBookmark(item.id)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons
                  name={bookmarked ? 'heart' : 'heart-outline'}
                  size={16}
                  color={bookmarked ? '#EF4444' : '#CBD5E1'}
                />
              </TouchableOpacity>
            </View>
            {/* 캐시 적립 */}
            <View style={styles.rewardRow}>
              <View style={styles.cashCircle}>
                <Text style={styles.cashCircleText}>C</Text>
              </View>
              <Text style={styles.rewardText}>완성 시 캐시 적립</Text>
            </View>
            {/* 진행바 */}
            <View style={styles.miniBar}>
              <View style={[styles.miniBarFill, { width: `${pct}%` as any }]} />
            </View>
          </View>
        </AnimatedCard>
      </View>
    );
  };

  const ListHeader = () => (
    <>
      {/* ── 스티키 헤더 ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTag}>Healing Art-Tech</Text>
          <Text style={styles.headerTitle}>힐링다이아</Text>
        </View>
        <TouchableOpacity style={styles.cashPill} onPress={() => { /* points tab */ }}>
          <View style={styles.cashCircleHeader}>
            <Text style={styles.cashCircleHeaderText}>C</Text>
          </View>
          <Text style={styles.cashPillNum}>{totalPoints.toLocaleString()}</Text>
          <MaterialCommunityIcons name="plus-circle-outline" size={14} color="#CBD5E1" />
        </TouchableOpacity>
      </View>

      {/* ── 이벤트 배너 ── */}
      <View style={styles.bannerWrap}>
        <LinearGradient
          colors={['#A78BFA', '#60A5FA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View>
            <Text style={styles.bannerTag}>Weekly Special</Text>
            <Text style={styles.bannerTitle}>{'보석으로 채우는\n나만의 힐링 아트'}</Text>
            <TouchableOpacity style={styles.bannerBtn} onPress={() => setDailyVisible(true)}>
              <Text style={styles.bannerBtnText}>출석 체크하기</Text>
              <MaterialCommunityIcons name="chevron-right" size={14} color="#1E293B" />
            </TouchableOpacity>
          </View>
          <MaterialCommunityIcons
            name="diamond-stone"
            size={100}
            color="rgba(255,255,255,0.12)"
            style={styles.bannerDiamond}
          />
        </LinearGradient>
      </View>

      {/* ── 카테고리 4박스 ── */}
      <View style={styles.catRow}>
        {CATEGORIES.map((cat, i) => (
          <TouchableOpacity
            key={cat.label}
            style={[styles.catBox, activeCat === i && styles.catBoxActive]}
            onPress={() => setActiveCat(i)}
          >
            <MaterialCommunityIcons
              name={cat.icon as any}
              size={18}
              color={activeCat === i ? '#9333EA' : '#94A3B8'}
            />
            <Text style={[styles.catLabel, activeCat === i && styles.catLabelActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── 섹션 헤더 ── */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {['전체 도안', '인기 도안', '신규 도안', '북마크'][activeCat]}
        </Text>
        {activeCat !== 0 && (
          <TouchableOpacity style={styles.seeAllBtn} onPress={() => setActiveCat(0)}>
            <Text style={styles.seeAllText}>전체보기</Text>
            <MaterialCommunityIcons name="chevron-right" size={14} color="#94A3B8" />
          </TouchableOpacity>
        )}
      </View>
    </>
  );

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>
        <FlatList
          data={filteredPages}
          keyExtractor={item => item.id}
          numColumns={2}
          renderItem={renderItem}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons
                name={activeCat === 3 ? 'heart-outline' : 'image-off-outline'}
                size={40}
                color="#CBD5E1"
              />
              <Text style={styles.emptyText}>
                {activeCat === 3 ? '북마크한 도안이 없어요' : '도안이 없어요'}
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: navHeight + 16 }}
          columnWrapperStyle={filteredPages.length > 0 ? { gap: 16, marginBottom: 16 } : undefined}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>

      <DailyModal visible={dailyVisible} onClose={() => setDailyVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  safe:      { flex: 1 },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    backgroundColor: 'rgba(248,249,253,0.9)',
  },
  headerTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9333EA',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  cashPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cashCircleHeader: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCircleHeaderText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
  },
  cashPillNum: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E293B',
  },

  // 배너
  bannerWrap: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 4,
  },
  banner: {
    height: 176,
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  bannerTag: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  bannerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
    marginBottom: 16,
  },
  bannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  bannerBtnText: {
    color: '#1E293B',
    fontSize: 12,
    fontWeight: '900',
  },
  bannerDiamond: {
    position: 'absolute',
    right: -16,
    bottom: -16,
  },

  // 카테고리
  catRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 10,
    marginBottom: 4,
  },
  catBox: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
  },
  catBoxActive: {
    borderColor: '#9333EA',
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  catLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  catLabelActive: {
    color: '#7E22CE',
  },

  // 섹션 헤더
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 28,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },

  // 카드
  cardWrapper: { flex: 1 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 28,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  thumbWrap: {
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 10,
  },
  thumbBg: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pctBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  pctBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
  clearBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#9333EA',
    borderRadius: 20,
    padding: 3,
  },
  cardBody: { paddingHorizontal: 4 },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '800',
    flex: 1,
    marginRight: 4,
  },
  emptyBox: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  cashCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cashCircleText: {
    color: '#fff',
    fontSize: 7,
    fontWeight: '900',
  },
  rewardText: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
  },
  miniBar: {
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    backgroundColor: '#9333EA',
    borderRadius: 2,
  },
});
