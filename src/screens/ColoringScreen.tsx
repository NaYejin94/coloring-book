import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, PanResponder, StyleSheet, Animated,
  Dimensions, SafeAreaView, Alert, Platform, StatusBar, ScrollView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PAGES } from '../pages';
import { loadCustomPages } from '../pages/customPages';
import { PageMeta } from '../types';
import ColorSelector from '../components/ColorSelector';
import PixelGrid from '../components/PixelGrid';
import GuideModal from '../components/GuideModal';
import SampleModal from '../components/SampleModal';
import CompletionModal from '../components/CompletionModal';
import GoldenGemPopup, { GemPosition, randomGemPosition } from '../components/GoldenGemPopup';
import { BannerAd, BannerAdSize, BANNER_ID, useInterstitialAd, useRewardedAd } from '../hooks/useAds';
import { incrementQuestProgress } from '../hooks/useDailyQuests';
import { useSound } from '../hooks/useSound';
import { useSettings } from '../hooks/useSettings';
import { usePoints } from '../hooks/usePoints';

const { width, height } = Dimensions.get('window');
const SVG_SIZE = width - 24;
const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
// 그리드 영역에 할당할 최대 높이 (화면의 55%)
const MAX_GRID_HEIGHT = height * 0.55;

interface Props {
  pageId: string;
  onBack: () => void;
}

const ZOOM_LEVELS = [1, 1.5, 2] as const;
type ZoomLevel = typeof ZOOM_LEVELS[number];

export default function ColoringScreen({ pageId, onBack }: Props) {
  const [page, setPage] = useState<PageMeta | null>(PAGES.find(p => p.id === pageId) ?? null);

  useEffect(() => {
    const found = PAGES.find(p => p.id === pageId);
    if (found) {
      setPage(found);
    } else {
      loadCustomPages().then(customs => {
        const cp = customs.find(p => p.id === pageId);
        if (cp) setPage(cp);
      });
    }
  }, [pageId]);

  if (!page) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F8F9FD', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </View>
    );
  }

  return <ColoringScreenContent page={page} pageId={pageId} onBack={onBack} />;
}

function ColoringScreenContent({ page, pageId, onBack }: { page: PageMeta; pageId: string; onBack: () => void }) {
  const { grid, numberColors } = page;

  const gridRows = grid.length;
  const gridCols = grid[0]?.length ?? 1;

  const totalCells = useMemo(() => {
    let n = 0;
    grid.forEach(row => row.forEach(v => { if (v > 0) n++; }));
    return n;
  }, [grid]);

  const [filledCells, setFilledCells]     = useState<Record<string, boolean>>({});
  const [selectedNum,  setSelectedNum]    = useState<number | null>(null);
  const [guideVisible, setGuideVisible]   = useState(false);
  const [sampleVisible, setSampleVisible] = useState(false);
  const [completionVisible, setCompletionVisible] = useState(false);
  const [zoomLevel, setZoomLevel]         = useState<ZoomLevel>(1);
  const [earnedCash, setEarnedCash]       = useState(0);
  const [gemVisible, setGemVisible]       = useState(false);
  const [gemPosition, setGemPosition]     = useState<GemPosition>({ x: 100, y: 200 });
  const [hintNum,    setHintNum]          = useState<number | null>(null);
  const [itemMode,   setItemMode]         = useState<'none' | 'bucket'>('none');
  const gemTimerRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemModeRef    = useRef<'none' | 'bucket'>('none');
  itemModeRef.current  = itemMode;
  const fillGemBuf     = useRef(0); // 퀘스트용 채우기 카운터 버퍼
  const { show: showAd } = useInterstitialAd();
  const { show: showRewardedAd } = useRewardedAd();
  const { playTap, playComplete, playSelect } = useSound();
  const { settings } = useSettings();
  const { totalPoints, earnPoints, addBonus } = usePoints();

  // zoom 적용 후 실제 셀 크기 / SVG 크기
  const cellSize   = (SVG_SIZE * zoomLevel) / gridCols;
  const svgWidth   = cellSize * gridCols;
  const svgHeight  = cellSize * gridRows;
  // 화면에 표시할 뷰포트 높이 (zoom=1이면 svgHeight, 크면 MAX_GRID_HEIGHT로 고정)
  const viewHeight = Math.min(svgHeight, MAX_GRID_HEIGHT);

  const storageKey = `pixelgrid_${pageId}`;
  const guideKey   = 'guide_shown_v2';

  // Refs
  const filledRef        = useRef(filledCells);
  filledRef.current      = filledCells;
  const selectedNumRef   = useRef(selectedNum);
  selectedNumRef.current = selectedNum;
  const lastCellRef      = useRef<string | null>(null);
  const completionShown  = useRef(false);
  const vibrationRef     = useRef(settings.vibrationEnabled);
  vibrationRef.current   = settings.vibrationEnabled;

  useEffect(() => {
    completionShown.current = false;
    lastCellRef.current = null;
    setZoomLevel(1);

    AsyncStorage.getItem(storageKey).then(data => {
      const saved = data ? JSON.parse(data) : {};
      setFilledCells(saved);
      filledRef.current = saved;
    });
    AsyncStorage.getItem(guideKey).then(shown => {
      if (!shown) { setGuideVisible(true); AsyncStorage.setItem(guideKey, 'true'); }
    });
    const firstNum = Math.min(...Object.keys(numberColors).map(Number));
    setSelectedNum(firstNum);
    selectedNumRef.current = firstNum;
  }, [pageId]);

  // 황금 보석 랜덤 등장 타이머 (30~90초)
  useEffect(() => {
    const schedule = () => {
      const delay = 30_000 + Math.random() * 60_000;
      gemTimerRef.current = setTimeout(() => {
        if (!completionShown.current) {
          setGemPosition(randomGemPosition());
          setGemVisible(true);
        }
      }, delay);
    };
    schedule();
    return () => {
      if (gemTimerRef.current) clearTimeout(gemTimerRef.current);
    };
  }, [pageId]);

  const handleGemCatch = () => {
    setGemVisible(false);
    const reward = Math.random() < 0.5 ? 5 : 10; // 5C or 10C
    incrementQuestProgress('catch_gem', 1);
    showRewardedAd(() => {
      addBonus(reward);
    });
    // 다음 보석 예약
    const delay = 30_000 + Math.random() * 60_000;
    gemTimerRef.current = setTimeout(() => {
      if (!completionShown.current) {
        setGemPosition(randomGemPosition());
        setGemVisible(true);
      }
    }, delay);
  };

  const handleGemExpire = () => {
    setGemVisible(false);
    // 만료 후 다음 보석 예약
    const delay = 30_000 + Math.random() * 60_000;
    gemTimerRef.current = setTimeout(() => {
      if (!completionShown.current) {
        setGemPosition(randomGemPosition());
        setGemVisible(true);
      }
    }, delay);
  };

  // 터치 → 셀 채우기
  const handleTouchRef = useRef<(x: number, y: number) => void>(() => {});
  handleTouchRef.current = (touchX: number, touchY: number) => {
    const num = selectedNumRef.current;
    if (num === null) return;

    const col = Math.floor(touchX / cellSize);
    const row = Math.floor(touchY / cellSize);
    if (row < 0 || row >= gridRows || col < 0 || col >= gridCols) return;

    const cellNum = grid[row][col];

    // 페인트통 모드: 연결된 같은 번호 셀 flood fill
    if (itemModeRef.current === 'bucket') {
      if (cellNum <= 0) return;
      setItemMode('none');
      if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      applyFill(floodFill(row, col, cellNum));
      return;
    }

    if (cellNum !== num) return;

    const key = `${row}_${col}`;
    if (key === lastCellRef.current) return;
    lastCellRef.current = key;
    if (filledRef.current[key]) return;

    if (vibrationRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playTap(num); // 색상마다 다른 음표

    // 퀘스트: 보석 채우기 (10개 단위로 flush)
    fillGemBuf.current++;
    if (fillGemBuf.current >= 10) {
      incrementQuestProgress('fill_gems', fillGemBuf.current);
      fillGemBuf.current = 0;
    }

    const newFilled = { ...filledRef.current, [key]: true };
    filledRef.current = newFilled;
    setFilledCells(newFilled);
    AsyncStorage.setItem(storageKey, JSON.stringify(newFilled));

    if (Object.keys(newFilled).length >= totalCells && !completionShown.current) {
      completionShown.current = true;
      if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playComplete();
      // 퀘스트: 도안 완성 + 남은 버퍼 flush
      if (fillGemBuf.current > 0) {
        incrementQuestProgress('fill_gems', fillGemBuf.current);
        fillGemBuf.current = 0;
      }
      incrementQuestProgress('complete_page', 1);
      earnPoints(pageId, gridCols).then(({ earned }) => {
        setEarnedCash(earned);
        setTimeout(() => {
          showAd();
          setCompletionVisible(true);
        }, 300);
      });
    }
  };

  // PanResponder: 색상 선택 중일 때만 터치 캡처 (나머지는 ScrollView가 처리)
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => selectedNumRef.current !== null,
    onMoveShouldSetPanResponder:  () => selectedNumRef.current !== null,
    onPanResponderGrant: (evt) => {
      lastCellRef.current = null;
      const { locationX, locationY } = evt.nativeEvent;
      handleTouchRef.current(locationX, locationY);
    },
    onPanResponderMove: (evt) => {
      const { locationX, locationY } = evt.nativeEvent;
      handleTouchRef.current(locationX, locationY);
    },
    onPanResponderRelease: () => { lastCellRef.current = null; },
  }), []);

  const handleReset = () => {
    Alert.alert('초기화', '채운 보석을 모두 지울까요?', [
      { text: '취소', style: 'cancel' },
      { text: '초기화', style: 'destructive', onPress: () => {
        setFilledCells({});
        filledRef.current = {};
        completionShown.current = false;
        AsyncStorage.removeItem(storageKey);
      }},
    ]);
  };

  // ── 아이템 로직 ──────────────────────────────────
  // Flood fill: 터치 셀과 연결된 같은 번호 셀 모두 반환
  const floodFill = (startRow: number, startCol: number, targetNum: number): string[] => {
    const result: string[] = [];
    const visited = new Set<string>();
    const queue: [number, number][] = [[startRow, startCol]];
    while (queue.length > 0) {
      const [r, c] = queue.shift()!;
      const key = `${r}_${c}`;
      if (visited.has(key)) continue;
      if (r < 0 || r >= gridRows || c < 0 || c >= gridCols) continue;
      if (grid[r][c] !== targetNum) continue;
      if (filledRef.current[key]) continue;
      visited.add(key);
      result.push(key);
      queue.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]);
    }
    return result;
  };

  const applyFill = (keys: string[]) => {
    if (keys.length === 0) return;
    const newFilled = { ...filledRef.current };
    keys.forEach(k => { newFilled[k] = true; });
    filledRef.current = newFilled;
    setFilledCells(newFilled);
    AsyncStorage.setItem(storageKey, JSON.stringify(newFilled));
    fillGemBuf.current += keys.length;
    if (fillGemBuf.current >= 10) {
      incrementQuestProgress('fill_gems', fillGemBuf.current);
      fillGemBuf.current = 0;
    }
    if (Object.keys(newFilled).length >= totalCells && !completionShown.current) {
      completionShown.current = true;
      if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playComplete();
      if (fillGemBuf.current > 0) { incrementQuestProgress('fill_gems', fillGemBuf.current); fillGemBuf.current = 0; }
      incrementQuestProgress('complete_page', 1);
      earnPoints(pageId, gridCols).then(({ earned }) => {
        setEarnedCash(earned);
        setTimeout(() => { showAd(); setCompletionVisible(true); }, 300);
      });
    }
  };

  // 돋보기: 선택 색상 빈 칸 5초 강조
  const handleMagnifier = () => {
    if (selectedNum === null) { Alert.alert('색상을 먼저 선택해주세요!'); return; }
    showRewardedAd(() => {
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      setHintNum(selectedNum);
      hintTimerRef.current = setTimeout(() => setHintNum(null), 5000);
    });
  };

  // 페인트통: 다음 터치에서 연결된 같은 색 flood fill
  const handleBucket = () => {
    if (selectedNum === null) { Alert.alert('색상을 먼저 선택해주세요!'); return; }
    showRewardedAd(() => {
      setItemMode('bucket');
    });
  };

  // 마법지팡이: 선택 색상 전체 즉시 채우기
  const handleWand = () => {
    if (selectedNum === null) { Alert.alert('색상을 먼저 선택해주세요!'); return; }
    showRewardedAd(() => {
      const keys: string[] = [];
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          const key = `${r}_${c}`;
          if (grid[r][c] === selectedNum && !filledRef.current[key]) keys.push(key);
        }
      }
      if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      applyFill(keys);
    });
  };

  const cycleZoom = () => {
    const idx = ZOOM_LEVELS.indexOf(zoomLevel);
    setZoomLevel(ZOOM_LEVELS[(idx + 1) % ZOOM_LEVELS.length]);
  };

  const filledCount = Object.keys(filledCells).length;
  const progress    = totalCells > 0 ? filledCount / totalCells : 0;

  // 애니메이션 프로그레스 바
  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: progress,
      tension: 40,
      friction: 12,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>

        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { showAd(); onBack(); }} style={styles.headerBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{page.title}</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity onPress={cycleZoom} style={styles.headerBtn}>
              <Text style={styles.zoomText}>{zoomLevel}x</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSampleVisible(true)} style={styles.headerBtn}>
              <MaterialCommunityIcons name="palette" size={22} color="#64748B" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setGuideVisible(true)} style={styles.headerBtn}>
              <MaterialCommunityIcons name="help-circle-outline" size={22} color="#64748B" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleReset} style={styles.headerBtn}>
              <MaterialCommunityIcons name="refresh" size={22} color="#64748B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* 진행도 */}
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>{filledCount} / {totalCells} 보석 완성</Text>
          <View style={styles.progressBar}>
            <Animated.View style={[styles.progressFill, {
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            }]} />
          </View>
        </View>

        {/* 줌 힌트 */}
        {zoomLevel > 1 && selectedNum === null && (
          <Text style={styles.zoomHint}>✋ 손가락으로 스크롤 가능 | 색상 선택 시 색칠 모드</Text>
        )}
        {zoomLevel > 1 && selectedNum !== null && (
          <Text style={styles.zoomHint}>🎨 색칠 모드 — 색상 해제 시 스크롤 가능</Text>
        )}

        {/* 픽셀 그리드 */}
        <View style={[styles.gridWrapper, { height: viewHeight }]}>
          <ScrollView
            horizontal
            scrollEnabled={selectedNum === null}
            showsHorizontalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <ScrollView
              scrollEnabled={selectedNum === null}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              style={{ flex: 1 }}
              contentContainerStyle={{ flexGrow: 1 }}
            >
              <View style={{ width: svgWidth, height: svgHeight }}>
                <PixelGrid
                  grid={grid}
                  numberColors={numberColors}
                  filledCells={filledCells}
                  cellSize={cellSize}
                  selectedNum={selectedNum}
                  hintNum={hintNum}
                />
                <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
              </View>
            </ScrollView>
          </ScrollView>
        </View>

        {/* 아이템 바 */}
        <View style={styles.itemBar}>
          <TouchableOpacity
            style={[styles.itemBtn, hintNum !== null && styles.itemBtnActive]}
            onPress={handleMagnifier}
          >
            <MaterialCommunityIcons name="magnify" size={20} color={hintNum !== null ? '#7C3AED' : '#64748B'} />
            <Text style={[styles.itemLabel, hintNum !== null && styles.itemLabelActive]}>돋보기</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.itemBtn, itemMode === 'bucket' && styles.itemBtnActive]}
            onPress={handleBucket}
          >
            <MaterialCommunityIcons name="bucket" size={20} color={itemMode === 'bucket' ? '#7C3AED' : '#64748B'} />
            <Text style={[styles.itemLabel, itemMode === 'bucket' && styles.itemLabelActive]}>페인트통</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.itemBtn} onPress={handleWand}>
            <MaterialCommunityIcons name="auto-fix" size={20} color="#64748B" />
            <Text style={styles.itemLabel}>마법지팡이</Text>
          </TouchableOpacity>
          <Text style={styles.itemAdHint}>📺 광고 보고 사용</Text>
        </View>

        {/* 색상 선택기 */}
        <View style={styles.selectorContainer}>
          <ColorSelector
            numberColors={numberColors}
            grid={grid}
            filledCells={filledCells}
            selectedNum={selectedNum}
            onSelect={num => { playSelect(); setSelectedNum(prev => prev === num ? null : num); }}
          />
        </View>

        {/* 배너 광고 */}
        <View style={styles.banner}>
          <BannerAd unitId={BANNER_ID} size={BannerAdSize.BANNER} />
        </View>

      </SafeAreaView>

      {/* 황금 보석 팝업 */}
      {gemVisible && (
        <GoldenGemPopup
          position={gemPosition}
          onCatch={handleGemCatch}
          onExpire={handleGemExpire}
        />
      )}

      <GuideModal  visible={guideVisible}  onClose={() => setGuideVisible(false)} />
      <SampleModal visible={sampleVisible} page={page} onClose={() => setSampleVisible(false)} />
      <CompletionModal
        visible={completionVisible}
        page={page}
        earnedCash={earnedCash}
        totalCash={totalPoints}
        onWatchAd={(onRewarded) => showRewardedAd(onRewarded)}
        onBonusEarned={(bonus) => addBonus(bonus)}
        onClose={() => setCompletionVisible(false)}
        onBackToGallery={() => { setCompletionVisible(false); onBack(); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  safe:      { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  headerBtn:   { padding: 6 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: '#1E293B', fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  zoomText: {
    color: '#7C3AED',
    fontSize: 13,
    fontWeight: '700',
    borderWidth: 1.5,
    borderColor: '#7C3AED',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  progressRow: { paddingHorizontal: 16, marginVertical: 8, gap: 5 },
  progressText: { color: '#94A3B8', fontSize: 11, textAlign: 'right', fontWeight: '500' },
  progressBar:  { height: 6, backgroundColor: '#EDE9FE', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#7C3AED', borderRadius: 3 },
  zoomHint: {
    color: '#94A3B8',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 4,
  },
  gridWrapper: {
    alignSelf: 'center',
    width: SVG_SIZE,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  itemBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 8,
    gap: 6,
  },
  itemBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 14,
    gap: 3,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  itemBtnActive: {
    backgroundColor: '#EDE9FE',
    borderWidth: 1.5,
    borderColor: '#7C3AED',
  },
  itemLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
  },
  itemLabelActive: {
    color: '#7C3AED',
  },
  itemAdHint: {
    color: '#CBD5E1',
    fontSize: 8,
    textAlign: 'center',
    marginTop: 2,
  },
  selectorContainer: {
    marginTop: 8,
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  banner: { alignItems: 'center', marginTop: 8 },
});
