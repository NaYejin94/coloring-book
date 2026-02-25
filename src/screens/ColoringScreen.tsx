import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, PanResponder, StyleSheet, Animated,
  Dimensions, SafeAreaView, Alert, Platform, StatusBar, ScrollView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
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
import { BannerAd, BannerAdSize, BANNER_ID, useInterstitialAd } from '../hooks/useAds';
import { useSound } from '../hooks/useSound';
import { useSettings } from '../hooks/useSettings';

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
      <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
        <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT, justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color="#a78bfa" />
        </SafeAreaView>
      </LinearGradient>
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
  const { show: showAd } = useInterstitialAd();
  const { playTap, playComplete, playSelect } = useSound();
  const { settings } = useSettings();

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

  // 터치 → 셀 채우기
  const handleTouchRef = useRef<(x: number, y: number) => void>(() => {});
  handleTouchRef.current = (touchX: number, touchY: number) => {
    const num = selectedNumRef.current;
    if (num === null) return;

    const col = Math.floor(touchX / cellSize);
    const row = Math.floor(touchY / cellSize);
    if (row < 0 || row >= gridRows || col < 0 || col >= gridCols) return;

    const cellNum = grid[row][col];
    if (cellNum !== num) return;

    const key = `${row}_${col}`;
    if (key === lastCellRef.current) return;
    lastCellRef.current = key;
    if (filledRef.current[key]) return;

    if (vibrationRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playTap(num); // 색상마다 다른 음표

    const newFilled = { ...filledRef.current, [key]: true };
    filledRef.current = newFilled;
    setFilledCells(newFilled);
    AsyncStorage.setItem(storageKey, JSON.stringify(newFilled));

    if (Object.keys(newFilled).length >= totalCells && !completionShown.current) {
      completionShown.current = true;
      if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playComplete();
      setTimeout(() => {
        showAd();
        setCompletionVisible(true);
      }, 300);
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
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>

        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { showAd(); onBack(); }} style={styles.headerBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="rgba(255,255,255,0.85)" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{page.title}</Text>
          <View style={styles.headerRight}>
            {/* 줌 버튼 */}
            <TouchableOpacity onPress={cycleZoom} style={styles.headerBtn}>
              <Text style={styles.zoomText}>{zoomLevel}x</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSampleVisible(true)} style={styles.headerBtn}>
              <MaterialCommunityIcons name="palette" size={22} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setGuideVisible(true)} style={styles.headerBtn}>
              <MaterialCommunityIcons name="help-circle-outline" size={22} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleReset} style={styles.headerBtn}>
              <MaterialCommunityIcons name="refresh" size={22} color="rgba(255,255,255,0.85)" />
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

        {/* 줌 힌트 (zoom > 1 일 때만 표시) */}
        {zoomLevel > 1 && selectedNum === null && (
          <Text style={styles.zoomHint}>✋ 손가락으로 스크롤 가능 | 색상 선택 시 색칠 모드</Text>
        )}
        {zoomLevel > 1 && selectedNum !== null && (
          <Text style={styles.zoomHint}>🎨 색칠 모드 — 색상 해제 시 스크롤 가능</Text>
        )}

        {/* 픽셀 그리드 (줌 > 1이면 ScrollView로 감싸기) */}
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
                />
                <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
              </View>
            </ScrollView>
          </ScrollView>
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

      <GuideModal  visible={guideVisible}  onClose={() => setGuideVisible(false)} />
      <SampleModal visible={sampleVisible} page={page} onClose={() => setSampleVisible(false)} />
      <CompletionModal
        visible={completionVisible}
        page={page}
        onClose={() => setCompletionVisible(false)}
        onBackToGallery={() => { setCompletionVisible(false); onBack(); }}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe:     { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167,139,250,0.12)',
  },
  headerBtn:   { padding: 6 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '600', flex: 1, textAlign: 'center' },
  zoomText: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '700',
    borderWidth: 1,
    borderColor: '#a78bfa',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  progressRow: { paddingHorizontal: 16, marginBottom: 4, gap: 4 },
  progressText: { color: 'rgba(255,255,255,0.55)', fontSize: 12, textAlign: 'right' },
  progressBar:  { height: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#a78bfa', borderRadius: 2 },
  zoomHint: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 4,
  },
  gridWrapper: {
    alignSelf: 'center',
    width: SVG_SIZE,
    backgroundColor: '#f0ede8',
    borderRadius: 16,
    overflow: 'hidden',
  },
  selectorContainer: {
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginHorizontal: 12,
    borderRadius: 16,
  },
  banner: { alignItems: 'center', marginTop: 8 },
});
