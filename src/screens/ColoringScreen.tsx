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
        <ActivityIndicator size="large" color="#D946EF" />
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
  const [canvasAreaHeight, setCanvasAreaHeight] = useState(0);

  const cellSize   = (SVG_SIZE * zoomLevel) / gridCols;
  const svgWidth   = cellSize * gridCols;
  const svgHeight  = cellSize * gridRows;
  // 화면에 표시할 뷰포트 높이: canvasOuter의 실제 높이 기준 (padding 32 제외)
  const viewHeight = Math.min(svgHeight, canvasAreaHeight > 0 ? canvasAreaHeight - 32 : MAX_GRID_HEIGHT);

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


  return (
    <View style={styles.container}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>

        {/* ── 헤더 (목업 GameScreen 스타일) ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { showAd(); onBack(); }} style={styles.headerIconBtn}>
            <MaterialCommunityIcons name="chevron-left" size={22} color="#1E293B" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle} numberOfLines={1}>{page.title}</Text>
            <View style={styles.headerSubRow}>
              <Text style={styles.headerSub}>{Math.round(progress * 100)}% 완료</Text>
              <View style={styles.headerDot} />
              <Text style={styles.headerSub}>{totalCells - filledCount}개 남음</Text>
            </View>
          </View>

          <TouchableOpacity onPress={() => setSampleVisible(true)} style={styles.headerIconBtn}>
            <MaterialCommunityIcons name="dots-vertical" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* ── 줌 + 기타 버튼 (작게) ── */}
        <View style={styles.subBar}>
          <TouchableOpacity onPress={cycleZoom} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="magnify-plus-outline" size={16} color="#64748B" />
            <Text style={styles.subBarText}>{zoomLevel}x</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setGuideVisible(true)} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="help-circle-outline" size={16} color="#64748B" />
            <Text style={styles.subBarText}>도움말</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleReset} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="refresh" size={16} color="#64748B" />
            <Text style={styles.subBarText}>초기화</Text>
          </TouchableOpacity>
          {zoomLevel > 1 && (
            <Text style={styles.zoomHint}>
              {selectedNum === null ? '✋ 스크롤 모드' : '🎨 색칠 모드'}
            </Text>
          )}
        </View>

        {/* ── 픽셀 그리드 (목업: white 카드, rounded-[40px], border-12 white) ── */}
        <View style={styles.canvasOuter} onLayout={(e) => setCanvasAreaHeight(e.nativeEvent.layout.height)}>
          <View style={[styles.canvasInner, { height: viewHeight }]}>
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
        </View>

        {/* ── 툴 버튼 (목업: w-14 h-14 = 56px, white, rounded-2xl, 3개 중앙 정렬) ── */}
        <View style={styles.toolRow}>
          <View style={styles.toolItem}>
            <TouchableOpacity
              style={[styles.toolBtn, hintNum !== null && styles.toolBtnActive]}
              onPress={handleMagnifier}
            >
              <MaterialCommunityIcons name="magnify" size={22} color={hintNum !== null ? '#9333EA' : '#475569'} />
            </TouchableOpacity>
            <Text style={styles.toolLabel}>힌트</Text>
          </View>

          <View style={styles.toolItem}>
            <TouchableOpacity
              style={[styles.toolBtn, itemMode === 'bucket' && styles.toolBtnActive]}
              onPress={handleBucket}
            >
              <MaterialCommunityIcons name="bucket" size={22} color={itemMode === 'bucket' ? '#9333EA' : '#475569'} />
            </TouchableOpacity>
            <Text style={styles.toolLabel}>채우기</Text>
          </View>

          <View style={styles.toolItem}>
            <TouchableOpacity style={styles.toolBtn} onPress={handleWand}>
              <MaterialCommunityIcons name="auto-fix" size={22} color="#475569" />
            </TouchableOpacity>
            <Text style={styles.toolLabel}>자동</Text>
          </View>
        </View>
        <Text style={styles.toolAdHint}>📺 광고 보고 사용</Text>

        {/* ── 팔레트 시트 (목업: white, rounded-t-[40px]) ── */}
        <View style={styles.paletteSheet}>
          <ColorSelector
            numberColors={numberColors}
            grid={grid}
            filledCells={filledCells}
            selectedNum={selectedNum}
            onSelect={num => { playSelect(); setSelectedNum(prev => prev === num ? null : num); }}
          />
          {/* 배너 광고 */}
          <View style={styles.banner}>
            <BannerAd unitId={BANNER_ID} size={BannerAdSize.BANNER} />
          </View>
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
  container: { flex: 1, backgroundColor: '#F4F6FB' },
  safe:      { flex: 1 },

  // 헤더 (목업 GameScreen 스타일)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle:  { color: '#1E293B', fontSize: 15, fontWeight: '800' },
  headerSubRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  headerSub:    { color: '#9333EA', fontSize: 10, fontWeight: '800' },
  headerDot:    { width: 3, height: 3, borderRadius: 2, backgroundColor: '#D8B4FE' },

  // 서브 바
  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.03)',
  },
  subBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  subBarText: { color: '#64748B', fontSize: 11, fontWeight: '600' },
  zoomHint:   { color: '#94A3B8', fontSize: 10, marginLeft: 'auto' as any },

  // 캔버스 (목업: border-12 white, rounded-[40px])
  canvasOuter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  canvasInner: {
    width: SVG_SIZE,
    backgroundColor: '#fff',
    borderRadius: 32,
    borderWidth: 10,
    borderColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },

  // 툴 버튼 (목업: w-14 h-14 = 56px, white, rounded-2xl)
  toolRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  toolItem: {
    alignItems: 'center',
    gap: 6,
  },
  toolBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  toolBtnActive: {
    backgroundColor: '#F3E8FF',
    borderColor: '#9333EA',
  },
  toolLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
  },
  toolAdHint: {
    color: '#CBD5E1',
    fontSize: 9,
    textAlign: 'center',
    marginTop: -4,
    marginBottom: 4,
  },

  // 팔레트 시트 (목업: white, rounded-t-[40px])
  paletteSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 16,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.04)',
  },
  banner: { alignItems: 'center', paddingVertical: 4 },
});
