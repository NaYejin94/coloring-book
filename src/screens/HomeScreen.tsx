import React, { useMemo, useRef, useCallback, useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Pressable, Animated,
  StyleSheet, Dimensions, ScrollView, Image,
  Platform, StatusBar,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PAGES } from '../pages';
import { PageMeta, PageTheme, CanvasMeta } from '../types';
import { CANVASES } from '../canvases';
import PixelGrid from '../components/PixelGrid';
import { useAllProgress, PageProgress } from '../hooks/useProgress';
import { useCustomPages } from '../hooks/useCustomPages';
import { usePoints } from '../hooks/usePoints';
import { useAttendance } from '../hooks/useAttendance';
import { useBookmarks } from '../hooks/useBookmarks';
import DailyModal from '../components/DailyModal';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
const CARD_GAP   = 14;
const H_PAD      = 20;
const CARD_SIZE  = (width - H_PAD * 2 - CARD_GAP) / 2;
const THUMB_SIZE = CARD_SIZE - 20;

// 캔버스 ID → 디자인 이미지 매핑 (있는 것만)
const CANVAS_IMAGES: Record<string, any> = {
  cat_teacup:    require('../../assets/designs/cat_teacup.png'),
  rabbit_flower: require('../../assets/designs/rabbit_flower.png'),
  redpanda_study:require('../../assets/designs/redpanda_study.png'),
  squirrel_baker:require('../../assets/designs/squirrel_baker.png'),
  terrarium_deer:require('../../assets/designs/terrarium_deer.png'),
};

const THEMES: { key: PageTheme | 'all' | 'bookmark'; label: string; emoji: string }[] = [
  { key: 'all',        label: '전체',       emoji: '✦' },
  { key: '본캐와부캐',  label: '본캐와부캐', emoji: '💼' },
  { key: '일상속판타지', label: '일상속판타지', emoji: '✨' },
  { key: '자연힐링',   label: '자연힐링',   emoji: '🌿' },
  { key: '판타지세계',  label: '판타지세계', emoji: '🔮' },
  { key: 'bookmark',   label: '북마크',     emoji: '❤' },
];

const THUMB_BG = ['#FFF7ED', '#FDF2F8', '#EFF6FF', '#F0FDF4', '#FFFBEB', '#F5F3FF'];

// 그리드 아이템 유니온 타입
type GridItem = { type: 'page'; data: PageMeta } | { type: 'canvas'; data: CanvasMeta };
type GridRow  = { left: GridItem; right: GridItem | null };

interface Props {
  onSelectPage: (pageId: string) => void;
  onSelectCanvas?: (canvasId: string) => void;
  refreshKey?: number;
  navHeight: number;
}

/* ── 다이아몬드 아이콘 ── */
function DiamondIcon({ size = 12, color = '#F59E0B' }: { size?: number; color?: string }) {
  const h = size / 2;
  return (
    <Svg width={size} height={size}>
      <Polygon points={`${h},0 ${size},${h} ${h},${size} 0,${h}`} fill={color} />
    </Svg>
  );
}

/* ── 캔버스 썸네일 ── */
function CanvasThumbnail({ canvas }: { canvas: CanvasMeta }) {
  const img = canvas.imageSource ?? CANVAS_IMAGES[canvas.id];
  if (img) {
    return (
      <Image
        source={img}
        style={{ width: CARD_SIZE, height: CARD_SIZE }}
        resizeMode="cover"
      />
    );
  }
  // 이미지 없는 캔버스는 그라디언트 폴백
  const colors = Object.values(canvas.numberColors);
  const palette = [
    colors[0] ?? '#a78bfa',
    colors[Math.floor(colors.length / 2)] ?? '#7c3aed',
    colors[colors.length - 1] ?? '#4f46e5',
  ] as [string, string, string];
  return (
    <LinearGradient
      colors={palette}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: CARD_SIZE, height: CARD_SIZE, alignItems: 'center', justifyContent: 'center' }}
    >
      <MaterialCommunityIcons name="view-grid" size={36} color="rgba(255,255,255,0.9)" />
    </LinearGradient>
  );
}

/* ── 픽셀 썸네일 ── */
function Thumbnail({ item, progress, size }: { item: PageMeta; progress?: PageProgress; size: number }) {
  // AI 이미지 기반 도안
  if (item.imageSource) {
    return (
      <View style={{ width: size, height: size }}>
        <Image
          source={item.imageSource}
          style={{ width: size, height: size }}
          resizeMode="cover"
        />
        {/* AI 도안 배지 */}
        <View style={s.aiBadge}>
          <Text style={s.aiBadgeText}>✦ AI</Text>
        </View>
      </View>
    );
  }

  const cols     = item.grid[0]?.length ?? 1;
  const cellSize = size / cols;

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

/* ── 이어하기 미니 카드 ── */
const CONTINUE_CARD_W = 120;
function ContinueCard({ item, progress, onPress }: { item: PageMeta; progress: PageProgress; onPress: () => void }) {
  const pct = progress.percentage ?? 0;
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={s.continueCard}>
      <View style={s.continueThumb}>
        {item.imageSource ? (
          <Image source={item.imageSource} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <PixelGrid
            grid={item.grid}
            numberColors={item.numberColors}
            filledCells={progress.filledCells}
            cellSize={(CONTINUE_CARD_W - 2) / (item.grid[0]?.length ?? 1)}
            displayMode="normal"
          />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.55)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={s.continuePct}>
          <Text style={s.continuePctText}>{pct}%</Text>
        </View>
      </View>
      <Text style={s.continueTitle} numberOfLines={2}>{item.title}</Text>
      <View style={s.continueBar}>
        <View style={[s.continueBarFill, { width: `${pct}%` as any }]} />
      </View>
    </TouchableOpacity>
  );
}

/* ── 페이지 카드 ── */
function PageCard({
  item, progress, bgColor, bookmarked, onPress, onBookmark,
}: {
  item: PageMeta; progress?: PageProgress; bgColor: string;
  bookmarked: boolean; onPress: () => void; onBookmark: () => void;
}) {
  const pct      = progress?.percentage ?? 0;
  const scale    = useRef(new Animated.Value(1)).current;
  const pressIn  = useCallback(() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, tension: 200, friction: 12 }).start(), []);
  const pressOut = useCallback(() => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, tension: 200, friction: 12 }).start(), []);

  const { diffLabel, diffColor } = useMemo(() => ({
    diffLabel: item.difficulty === 'simple' ? 'Easy' : item.difficulty === 'standard' ? 'Normal' : 'Expert',
    diffColor: item.difficulty === 'simple' ? '#10B981' : item.difficulty === 'standard' ? '#F59E0B' : '#EF4444',
  }), [item.difficulty]);

  return (
    <Pressable onPressIn={pressIn} onPressOut={pressOut} onPress={onPress} style={{ flex: 1 }}>
      <Animated.View style={[s.card, { transform: [{ scale }] }]}>
        <View style={[s.thumbWrap, { backgroundColor: item.imageSource ? '#EEF2FF' : bgColor }]}>
          <Thumbnail item={item} progress={progress} size={THUMB_SIZE} />
          {pct > 0 && pct < 100 && (
            <View style={s.pctBadge}><Text style={s.pctBadgeText}>{pct}%</Text></View>
          )}
          {progress?.status === 'completed' && (
            <View style={s.clearBadge}>
              <MaterialCommunityIcons name="check" size={10} color="#fff" />
            </View>
          )}
        </View>
        <View style={s.cardBody}>
          <Text style={s.cardTitle} numberOfLines={1}>{item.title}</Text>
          <View style={s.cardMeta}>
            <View style={[s.diffBadge, { backgroundColor: `${diffColor}1A` }]}>
              <Text style={[s.diffText, { color: diffColor }]}>{diffLabel}</Text>
            </View>
            <TouchableOpacity onPress={onBookmark} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialCommunityIcons
                name={bookmarked ? 'heart' : 'heart-outline'}
                size={14} color={bookmarked ? '#EF4444' : '#CBD5E1'}
              />
            </TouchableOpacity>
          </View>
          {pct > 0 && (
            <View style={s.miniBar}>
              <View style={[s.miniBarFill, { width: `${pct}%` as any }]} />
            </View>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

/* ── 캔버스 카드 ── */
function CanvasCard({ canvas, onPress }: { canvas: CanvasMeta; onPress: () => void }) {
  const scale    = useRef(new Animated.Value(1)).current;
  const pressIn  = useCallback(() => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, tension: 200, friction: 12 }).start(), []);
  const pressOut = useCallback(() => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, tension: 200, friction: 12 }).start(), []);

  return (
    <Pressable onPressIn={pressIn} onPressOut={pressOut} onPress={onPress} style={{ flex: 1 }}>
      <Animated.View style={[s.card, { transform: [{ scale }] }]}>
        <CanvasThumbnail canvas={canvas} />
        <View style={s.cardBody}>
          <Text style={s.cardTitle} numberOfLines={1}>{canvas.title}</Text>
          <View style={s.cardMeta}>
            <View style={s.mosaicTag}><Text style={s.mosaicTagText}>Mosaic</Text></View>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

/* ── 메인 ── */
export default function HomeScreen({ onSelectPage, onSelectCanvas, refreshKey, navHeight }: Props) {
  const { customPages }    = useCustomPages(refreshKey);
  const allPages           = useMemo(() => [...PAGES, ...customPages], [customPages]);
  const { progressMap }    = useAllProgress(refreshKey, allPages);
  const { totalPoints }    = usePoints();
  const { checkedInToday } = useAttendance();
  const { bookmarks, toggleBookmark, isBookmarked } = useBookmarks();
  const [dailyVisible, setDailyVisible] = useState(false);
  const [activeTheme, setActiveTheme]   = useState<PageTheme | 'all' | 'bookmark'>('all');

  useEffect(() => {
    if (!checkedInToday) {
      const t = setTimeout(() => setDailyVisible(true), 800);
      return () => clearTimeout(t);
    }
  }, [checkedInToday]);

  const completedCount = useMemo(
    () => allPages.filter(p => progressMap[p.id]?.status === 'completed').length,
    [allPages, progressMap],
  );

  // 이어하기 대상 (진행 중인 도안, 최근 진행률 높은 순)
  const inProgressPages = useMemo(() =>
    allPages
      .filter(p => progressMap[p.id]?.status === 'in_progress')
      .sort((a, b) => (progressMap[b.id]?.percentage ?? 0) - (progressMap[a.id]?.percentage ?? 0))
      .slice(0, 8),
    [allPages, progressMap],
  );

  // 테마 필터 적용
  const gridItems = useMemo((): GridItem[] => {
    let canvases: CanvasMeta[];
    let pages: PageMeta[];

    if (activeTheme === 'bookmark') {
      canvases = CANVASES.filter(c => bookmarks.has(c.id));
      pages    = allPages.filter(p => bookmarks.has(p.id));
    } else if (activeTheme === 'all') {
      canvases = CANVASES;
      pages    = allPages;
    } else {
      canvases = CANVASES.filter(c => (c.theme ?? '자연힐링') === activeTheme);
      pages    = allPages.filter(p => (p.theme ?? '자연힐링') === activeTheme);
    }

    return [
      ...canvases.map(c => ({ type: 'canvas' as const, data: c })),
      ...pages.map(p => ({ type: 'page' as const, data: p })),
    ];
  }, [activeTheme, allPages, bookmarks]);

  const rows = useMemo((): GridRow[] => {
    const result: GridRow[] = [];
    for (let i = 0; i < gridItems.length; i += 2) {
      result.push({ left: gridItems[i], right: gridItems[i + 1] ?? null });
    }
    return result;
  }, [gridItems]);

  // 히어로: 진행 중인 도안 우선, 없으면 첫 번째 도안
  const featuredPage = inProgressPages[0] ?? allPages[0];
  const heroSize     = Math.min(width - H_PAD * 2, 280);

  const renderCard = useCallback((item: GridItem | null, idx: number) => {
    if (!item) return <View key="empty" style={{ flex: 1 }} />;

    if (item.type === 'canvas') {
      return (
        <View key={item.data.id} style={s.cardWrapper}>
          <CanvasCard canvas={item.data} onPress={() => onSelectCanvas?.(item.data.id)} />
        </View>
      );
    }

    const page    = item.data;
    const bgColor = THUMB_BG[Math.abs(page.id.charCodeAt(0) + idx) % THUMB_BG.length];
    return (
      <View key={page.id} style={s.cardWrapper}>
        <PageCard
          item={page}
          progress={progressMap[page.id]}
          bgColor={bgColor}
          bookmarked={isBookmarked(page.id)}
          onPress={() => onSelectPage(page.id)}
          onBookmark={() => toggleBookmark(page.id)}
        />
      </View>
    );
  }, [progressMap, isBookmarked, onSelectPage, onSelectCanvas, toggleBookmark]);

  const renderItem = useCallback(({ item }: { item: GridRow }) => (
    <View style={s.rowWrap}>
      {renderCard(item.left, 0)}
      {renderCard(item.right, 1)}
    </View>
  ), [renderCard]);

  /* ── 리스트 헤더 ── */
  const ListHeader = useCallback(() => (
    <>
      {/* 헤더 */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <MaterialCommunityIcons name="diamond-stone" size={22} color="#7C3AED" />
          <Text style={s.headerTitle}>힐링다이아</Text>
        </View>
        <View style={s.headerRight}>
          <View style={s.gemPill}>
            <DiamondIcon size={12} color="#F59E0B" />
            <Text style={s.gemPillText}>{totalPoints.toLocaleString()}</Text>
          </View>
          <TouchableOpacity style={s.iconBtn} onPress={() => setDailyVisible(true)}>
            <MaterialCommunityIcons name="calendar-check-outline" size={18} color="#64748B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* 히어로 배너 */}
      {featuredPage && (
        <TouchableOpacity style={s.hero} onPress={() => onSelectPage(featuredPage.id)} activeOpacity={0.93}>
          <View style={s.heroThumbWrap}>
            <Thumbnail item={featuredPage} progress={progressMap[featuredPage.id]} size={heroSize} />
          </View>
          <LinearGradient
            colors={['transparent', 'rgba(15,23,42,0.82)']}
            style={StyleSheet.absoluteFill}
          >
            <View style={s.heroContent}>
              <View style={s.heroBadge}>
                <Text style={s.heroBadgeText}>
                  {inProgressPages.length > 0 ? '▶  이어하기' : '✦  추천 도안'}
                </Text>
              </View>
              <View style={s.heroBottom}>
                <View style={{ flex: 1 }}>
                  <Text style={s.heroTitle} numberOfLines={1}>{featuredPage.title}</Text>
                  <Text style={s.heroSub}>{allPages.length}개 도안 · {completedCount}개 완성</Text>
                </View>
                <View style={s.heroBtn}>
                  <MaterialCommunityIcons name="play" size={14} color="#0F172A" />
                  <Text style={s.heroBtnText}>
                    {inProgressPages.length > 0 ? '계속하기' : '시작'}
                  </Text>
                </View>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* 이어하기 섹션 (진행 중인 도안이 2개 이상일 때) */}
      {inProgressPages.length >= 2 && (
        <View style={s.continueSection}>
          <View style={s.sectionTitleRow}>
            <MaterialCommunityIcons name="history" size={16} color="#7C3AED" />
            <Text style={s.sectionTitle}>이어하기</Text>
            <Text style={s.sectionSub}>{inProgressPages.length}개 진행 중</Text>
          </View>
          <ScrollView
            horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingRight: 4 }}
          >
            {inProgressPages.map(p => (
              <ContinueCard
                key={p.id}
                item={p}
                progress={progressMap[p.id]!}
                onPress={() => onSelectPage(p.id)}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* 카테고리 칩 */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        style={s.chipScroll} contentContainerStyle={s.chipContent}
      >
        {THEMES.map(t => {
          const active = activeTheme === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[s.chip, active && s.chipActive]}
              onPress={() => setActiveTheme(t.key as any)}
              activeOpacity={0.75}
            >
              <Text style={s.chipEmoji}>{t.emoji}</Text>
              <Text style={[s.chipLabel, active && s.chipLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 섹션 타이틀 */}
      <View style={s.gridHeader}>
        <Text style={s.gridTitle}>
          {activeTheme === 'all' ? '전체 도안' : THEMES.find(t => t.key === activeTheme)?.label}
        </Text>
        <Text style={s.gridCount}>{gridItems.length}개</Text>
      </View>
    </>
  ), [
    totalPoints, featuredPage, progressMap, heroSize, allPages.length,
    completedCount, activeTheme, gridItems.length, onSelectPage, inProgressPages,
  ]);

  return (
    <View style={[s.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <FlatList
        data={rows}
        keyExtractor={(_, idx) => `row_${idx}`}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          gridItems.length === 0 ? (
            <View style={s.empty}>
              <MaterialCommunityIcons
                name={activeTheme === 'bookmark' ? 'heart-outline' : 'image-off-outline'}
                size={44} color="#CBD5E1"
              />
              <Text style={s.emptyText}>
                {activeTheme === 'bookmark' ? '북마크한 도안이 없어요' : '도안이 없어요'}
              </Text>
            </View>
          ) : null
        }
        contentContainerStyle={{ paddingHorizontal: H_PAD, paddingBottom: navHeight + 16 }}
        showsVerticalScrollIndicator={false}
      />
      <DailyModal visible={dailyVisible} onClose={() => setDailyVisible(false)} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },

  /* 헤더 */
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14,
  },
  headerLeft:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5 },
  gemPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#F1F5F9', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 7,
  },
  gemPillText: { fontSize: 13, fontWeight: '800', color: '#334155' },
  iconBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center',
  },

  /* 히어로 배너 */
  hero: {
    height: 220, borderRadius: 28, overflow: 'hidden', marginBottom: 20,
    shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16, shadowRadius: 20, elevation: 6,
  },
  heroThumbWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#EEF2FF', overflow: 'hidden',
  },
  heroContent: { flex: 1, justifyContent: 'flex-end', padding: 20 },
  heroBadge: {
    alignSelf: 'flex-start', backgroundColor: '#7C3AED',
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10,
  },
  heroBadgeText:   { color: '#fff', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  heroBottom:      { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  heroTitle:       { color: '#fff', fontSize: 20, fontWeight: '900', marginBottom: 3 },
  heroSub:         { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '600' },
  heroBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#fff', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 9,
  },
  heroBtnText: { color: '#0F172A', fontSize: 13, fontWeight: '800' },

  /* 카테고리 칩 */
  chipScroll:      { marginBottom: 20 },
  chipContent:     { gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 13, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: '#E2E8F0',
  },
  chipActive:      { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  chipEmoji:       { fontSize: 12 },
  chipLabel:       { fontSize: 12, fontWeight: '700', color: '#64748B' },
  chipLabelActive: { color: '#fff' },

  /* 그리드 */
  gridHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 14,
  },
  gridTitle: { fontSize: 18, fontWeight: '900', color: '#0F172A' },
  gridCount: { fontSize: 12, fontWeight: '700', color: '#94A3B8' },
  rowWrap:    { flexDirection: 'row', gap: CARD_GAP, marginBottom: 14 },
  cardWrapper: { flex: 1 },

  /* 카드 공통 */
  card: {
    backgroundColor: '#fff', borderRadius: 24,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    overflow: 'hidden',
  },
  thumbWrap: {
    aspectRatio: 1, alignItems: 'center', justifyContent: 'center',
    margin: 10, borderRadius: 16, overflow: 'hidden',
  },
  pctBadge: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: '#7C3AED', borderRadius: 8,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  pctBadgeText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  clearBadge: {
    position: 'absolute', top: 6, right: 6,
    backgroundColor: '#10B981', borderRadius: 10, padding: 3,
  },
  cardBody:  { paddingHorizontal: 10, paddingBottom: 12, gap: 5 },
  cardTitle: { fontSize: 12, fontWeight: '800', color: '#0F172A' },
  cardMeta:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  diffBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  diffText:  { fontSize: 9, fontWeight: '900' },
  miniBar:     { height: 3, backgroundColor: '#F1F5F9', borderRadius: 2, overflow: 'hidden' },
  miniBarFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 2 },

  /* 캔버스 카드 전용 */
  mosaicTag:     { backgroundColor: '#EDE9FE', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  mosaicTagText: { color: '#7C3AED', fontSize: 9, fontWeight: '800' },

  /* AI 뱃지 (이미지 기반 도안) */
  aiBadge: {
    position: 'absolute', bottom: 6, left: 6,
    backgroundColor: 'rgba(124,58,237,0.85)',
    borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2,
  },
  aiBadgeText: { color: '#fff', fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },

  /* 이어하기 섹션 */
  continueSection: { marginBottom: 20 },
  sectionTitleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12,
  },
  sectionTitle: { fontSize: 15, fontWeight: '900', color: '#0F172A', flex: 1 },
  sectionSub:   { fontSize: 11, fontWeight: '600', color: '#94A3B8' },

  /* 이어하기 카드 */
  continueCard: {
    width: CONTINUE_CARD_W,
    backgroundColor: '#fff',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  continueThumb: {
    width: CONTINUE_CARD_W, height: CONTINUE_CARD_W,
    backgroundColor: '#EEF2FF', overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  continuePct: {
    position: 'absolute', bottom: 6, right: 6,
    backgroundColor: '#7C3AED', borderRadius: 8,
    paddingHorizontal: 5, paddingVertical: 2,
  },
  continuePctText: { color: '#fff', fontSize: 9, fontWeight: '900' },
  continueTitle: {
    fontSize: 11, fontWeight: '700', color: '#0F172A',
    paddingHorizontal: 8, paddingTop: 8, paddingBottom: 4,
    lineHeight: 15,
  },
  continueBar:     { height: 3, backgroundColor: '#F1F5F9', margin: 8, marginTop: 0, borderRadius: 2, overflow: 'hidden' },
  continueBarFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 2 },

  /* 빈 상태 */
  empty:     { alignItems: 'center', paddingVertical: 52, gap: 12 },
  emptyText: { color: '#94A3B8', fontSize: 13, fontWeight: '600' },
});
