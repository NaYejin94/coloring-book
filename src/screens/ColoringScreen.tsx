import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, PanResponder, StyleSheet, Animated,
  Dimensions, SafeAreaView, Alert, Platform, StatusBar,
  ActivityIndicator, Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ImageProcessor, { ImageProcessorRef } from '../components/ImageProcessor';
import { PAGES } from '../pages';
import { loadCustomPages } from '../pages/customPages';
import { PageMeta } from '../types';
import ColorSelector from '../components/ColorSelector';
import PixelGrid from '../components/PixelGrid';
import MiniMap from '../components/MiniMap';
import GuideModal from '../components/GuideModal';
import SampleModal from '../components/SampleModal';
import CompletionModal from '../components/CompletionModal';
import GoldenGemPopup, { GemPosition, randomGemPosition } from '../components/GoldenGemPopup';
import ConfettiEffect from '../components/ConfettiEffect';
import { BannerAd, BannerAdSize, BANNER_ID, useInterstitialAd, useRewardedAd } from '../hooks/useAds';
import { incrementQuestProgress } from '../hooks/useDailyQuests';
import { useSound } from '../hooks/useSound';
import { useSettings } from '../hooks/useSettings';
import { usePoints } from '../hooks/usePoints';
import { useItems } from '../hooks/useItems';

const { width, height } = Dimensions.get('window');
const CANVAS_PADDING = 16;
const CANVAS_BORDER  = 10;
const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const MAX_GRID_HEIGHT   = height * 0.55;
const MIN_SCALE = 0.9;
const MAX_SCALE = 5;

// 초기 컨테이너 크기 추정 (onLayout 전 기본값)
const INIT_CW = width - CANVAS_PADDING * 2 - CANVAS_BORDER * 2;
const INIT_CH = MAX_GRID_HEIGHT - CANVAS_BORDER * 2;

interface Props {
  pageId: string;
  onBack: () => void;
  onReady?: () => void;
}

export default function ColoringScreen({ pageId, onBack, onReady }: Props) {
  const [page, setPage] = useState<PageMeta | null>(PAGES.find(p => p.id === pageId) ?? null);
  const [processedPage, setProcessedPage] = useState<PageMeta | null>(null);
  const [processing, setProcessing] = useState(false);
  const processorRef = useRef<ImageProcessorRef>(null);

  useEffect(() => { onReady?.(); }, []);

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

  const processImagePage = useCallback(async (p: PageMeta) => {
    const cacheKey = `img_page_v2_${p.id}`;
    try {
      const cached = await AsyncStorage.getItem(cacheKey);
      if (cached) {
        const { grid, numberColors } = JSON.parse(cached);
        setProcessedPage({ ...p, grid, numberColors });
        return;
      }
    } catch {}

    setProcessing(true);
    let step = 'start';
    try {
      step = 'asset.download';
      const expoAsset = await Asset.fromModule(p.imageSource).downloadAsync();
      const localUri = expoAsset.localUri;

      step = 'check.localUri';
      if (!localUri) throw new Error(`localUri가 null (hash:${expoAsset.hash})`);

      step = 'fs.readBase64';
      const base64 = await FileSystem.readAsStringAsync(localUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      step = 'check.base64';
      if (!base64 || base64.length < 100) throw new Error(`base64 너무 짧음: ${base64?.length}자`);

      const imageSrc = `data:image/png;base64,${base64}`;

      step = 'wait.processor';
      let waited = 0;
      while (!processorRef.current && waited < 5000) {
        await new Promise(r => setTimeout(r, 100));
        waited += 100;
      }
      if (!processorRef.current) throw new Error('ImageProcessor 초기화 실패');

      step = 'processImage';
      const result = await processorRef.current.processImage(imageSrc, 40, 40, 15);
      await AsyncStorage.setItem(cacheKey, JSON.stringify(result));
      setProcessedPage({ ...p, grid: result.grid, numberColors: result.numberColors });
    } catch (e: any) {
      console.error('Image processing failed at step:', step, e);
      Alert.alert(
        '이미지 변환 실패',
        `[${step}]\n${e?.message ?? '알 수 없음'}`,
        [{ text: '확인', onPress: onBack }],
      );
    } finally {
      setProcessing(false);
    }
  }, [onBack]);

  useEffect(() => {
    if (!page) return;
    if (!page.imageSource) {
      setProcessedPage(page);
    } else {
      processImagePage(page);
    }
  }, [page, processImagePage]);

  const showPage = processedPage;

  if (!showPage || processing) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F8F9FD', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        {page?.imageSource && <ImageProcessor ref={processorRef} />}
        <View style={{
          width: 72, height: 72, borderRadius: 24,
          backgroundColor: '#F3E8FF',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <ActivityIndicator size="large" color="#9333EA" />
        </View>
        {processing ? (
          <>
            <Text style={{ color: '#1E293B', fontSize: 16, fontWeight: '800' }}>도안 분석 중...</Text>
            <Text style={{ color: '#94A3B8', fontSize: 12 }}>AI가 색상 팔레트를 만들고 있어요 💎</Text>
          </>
        ) : (
          <Text style={{ color: '#94A3B8', fontSize: 14 }}>불러오는 중...</Text>
        )}
      </View>
    );
  }

  return <ColoringScreenContent page={showPage} pageId={pageId} onBack={onBack} />;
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

  // 색상별 전체 셀 수 (자동 진행 판단용)
  const colorTotals = useMemo(() => {
    const totals: Record<number, number> = {};
    grid.forEach(row => row.forEach(v => {
      if (v > 0) totals[v] = (totals[v] || 0) + 1;
    }));
    return totals;
  }, [grid]);
  const colorTotalsRef = useRef(colorTotals);
  colorTotalsRef.current = colorTotals;

  // ── 색상 그룹 파트 시스템 ─────────────────────────
  // 4색 이상이면 절반씩 2파트로 분할, 3색 이하는 단일 파트
  const colorGroups = useMemo(() => {
    const nums = Object.keys(numberColors).map(Number).sort((a, b) => a - b);
    if (nums.length <= 3) return [nums];
    const half = Math.ceil(nums.length / 2);
    return [nums.slice(0, half), nums.slice(half)];
  }, [numberColors]);

  // ── 게임 상태 ─────────────────────────────────────
  const [filledCells,      setFilledCells]      = useState<Record<string, boolean>>({});
  const [selectedNum,      setSelectedNum]       = useState<number | null>(null);
  const [currentSection,   setCurrentSection]    = useState(0);
  const [guideVisible,     setGuideVisible]      = useState(false);
  const [sampleVisible,    setSampleVisible]     = useState(false);
  const [completionVisible,setCompletionVisible] = useState(false);
  const [earnedCash,       setEarnedCash]        = useState(0);
  const [gemVisible,       setGemVisible]        = useState(false);
  const [gemPosition,      setGemPosition]       = useState<GemPosition>({ x: 100, y: 200 });
  const [hintNum,          setHintNum]           = useState<number | null>(null);
  const [itemMode,         setItemMode]          = useState<'none' | 'bucket'>('none');
  const [confettiVisible,  setConfettiVisible]   = useState(false);

  // 현재 섹션까지 활성화된 색상 번호 집합 (파트 미구분 시 undefined)
  const activeNumsSet = useMemo(
    () => new Set(colorGroups.slice(0, currentSection + 1).flat()),
    [colorGroups, currentSection]
  );

  // ── 핀치/패닝 Animated 값 ────────────────────────
  const scaleAnim      = useRef(new Animated.Value(1)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;

  // 현재 값 ref (클로저 stale 방지)
  const scaleRef = useRef(1);
  const txRef    = useRef(0);
  const tyRef    = useRef(0);

  // ── 캔버스 컨테이너 크기 ──────────────────────────
  // borderWidth 10 제외한 실제 콘텐츠 영역
  const [containerSize, setContainerSize] = useState({ width: INIT_CW, height: INIT_CH });
  const containerSizeRef  = useRef({ width: INIT_CW, height: INIT_CH });
  const canvasRef         = useRef<View>(null);
  const canvasPageOrigin  = useRef({ x: 0, y: 0 }); // content area 좌상단 page 좌표

  // 핀치 추적 ref
  const lastDistRef    = useRef<number | null>(null);
  const lastMidRef     = useRef<{ px: number; py: number } | null>(null);
  const isMultiRef     = useRef(false);
  const pinchRafRef    = useRef<number | null>(null); // 핀치 RAF 스로틀

  // 파트 시스템 refs (RAF 콜백에서 최신값 참조)
  const colorGroupsRef    = useRef(colorGroups);    colorGroupsRef.current    = colorGroups;
  const currentSectionRef = useRef(0);              currentSectionRef.current = currentSection;
  const activeNumsSetRef  = useRef(activeNumsSet);  activeNumsSetRef.current  = activeNumsSet;

  // 드로잉 RAF 배치 ref
  const pendingDrawRef          = useRef(false);
  const pendingCompletionRef    = useRef(false);
  // 색상 자동 진행 ref
  const filledPerColorRef       = useRef<Record<number, number>>({}); // 색상별 채워진 셀 수
  const pendingColorCompleteRef = useRef<number | null>(null);        // 완성된 색 번호

  // 드로잉 보간용: 이전 터치 위치 (빠른 드래그 시 빈 칸 방지)
  const lastDrawRowRef = useRef<number | null>(null);
  const lastDrawColRef = useRef<number | null>(null);

  // ── 도안 fit 계산 ─────────────────────────────────
  // scale=1 일 때 그리드 전체가 컨테이너에 꽉 맞게
  const baseCellSize = Math.min(
    containerSize.width  / gridCols,
    containerSize.height / gridRows,
  );
  const baseW = baseCellSize * gridCols;
  const baseH = baseCellSize * gridRows;

  // ref 동기화 (핸들러 내에서 사용)
  const baseCellSizeRef = useRef(baseCellSize);
  baseCellSizeRef.current = baseCellSize;
  const baseWRef = useRef(baseW);
  baseWRef.current = baseW;
  const baseHRef = useRef(baseH);
  baseHRef.current = baseH;

  // ── 기타 ref ──────────────────────────────────────
  const gemTimerRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const itemModeRef    = useRef<'none' | 'bucket'>('none');
  itemModeRef.current  = itemMode;
  const fillGemBuf     = useRef(0);
  const filledRef      = useRef(filledCells);
  filledRef.current    = filledCells;
  const selectedNumRef = useRef(selectedNum);
  selectedNumRef.current = selectedNum;
  const lastCellRef    = useRef<string | null>(null);
  const completionShown = useRef(false);

  const { show: showAd }        = useInterstitialAd();
  const { show: showRewardedAd} = useRewardedAd();
  const { playTap, playComplete, playSelect } = useSound();
  const { settings }            = useSettings();
  const { totalPoints, earnPoints, addBonus } = usePoints();
  const { inventory, consumeItem } = useItems();
  const vibrationRef = useRef(settings.vibrationEnabled);
  vibrationRef.current = settings.vibrationEnabled;

  const storageKey = `pixelgrid_${pageId}`;
  const guideKey   = 'guide_shown_v2';

  // ── 페이지 변경 시 초기화 ─────────────────────────
  useEffect(() => {
    completionShown.current = false;
    lastCellRef.current     = null;

    // zoom/pan 리셋
    scaleRef.current = 1; txRef.current = 0; tyRef.current = 0;
    scaleAnim.setValue(1);
    translateXAnim.setValue(0);
    translateYAnim.setValue(0);

    filledPerColorRef.current    = {};
    pendingColorCompleteRef.current = null;
    setCurrentSection(0);
    currentSectionRef.current = 0;

    AsyncStorage.getItem(storageKey).then(data => {
      const saved: Record<string, boolean> = data ? JSON.parse(data) : {};
      setFilledCells(saved);
      filledRef.current = saved;

      // 저장된 데이터에서 색상별 채운 수 복원
      const perColor: Record<number, number> = {};
      Object.keys(saved).forEach(key => {
        const sep = key.indexOf('_');
        const r = parseInt(key.slice(0, sep), 10);
        const c = parseInt(key.slice(sep + 1), 10);
        if (r >= 0 && r < gridRows && c >= 0 && c < gridCols) {
          const n = grid[r][c];
          if (n > 0) perColor[n] = (perColor[n] || 0) + 1;
        }
      });
      filledPerColorRef.current = perColor;

      // 저장된 진행 상태에서 현재 파트(섹션) 복원
      let section = 0;
      for (let s = 0; s < colorGroupsRef.current.length - 1; s++) {
        const done = colorGroupsRef.current[s].every(
          n => (perColor[n] || 0) >= (colorTotalsRef.current[n] || 0)
        );
        if (done) section = s + 1; else break;
      }
      setCurrentSection(section);
      currentSectionRef.current = section;

      // 복원된 섹션의 첫 번째 미완성 색상 선택
      const sectionNums = colorGroupsRef.current[section] ?? [];
      const firstNum = sectionNums.find(
        n => (perColor[n] || 0) < (colorTotalsRef.current[n] || 1)
      ) ?? sectionNums[0] ?? Math.min(...Object.keys(numberColors).map(Number));
      setSelectedNum(firstNum);
      selectedNumRef.current = firstNum;
    });
    AsyncStorage.getItem(guideKey).then(shown => {
      if (!shown) { setGuideVisible(true); AsyncStorage.setItem(guideKey, 'true'); }
    });
  }, [pageId]);

  // ── 황금 보석 타이머 ───────────────────────────────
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
    return () => { if (gemTimerRef.current) clearTimeout(gemTimerRef.current); };
  }, [pageId]);

  const scheduleGem = () => {
    const delay = 30_000 + Math.random() * 60_000;
    gemTimerRef.current = setTimeout(() => {
      if (!completionShown.current) { setGemPosition(randomGemPosition()); setGemVisible(true); }
    }, delay);
  };

  const handleGemCatch = () => {
    setGemVisible(false);
    const reward = Math.random() < 0.5 ? 5 : 10;
    incrementQuestProgress('catch_gem', 1);
    showRewardedAd(() => { addBonus(reward); });
    scheduleGem();
  };

  const handleGemExpire = () => {
    setGemVisible(false);
    scheduleGem();
  };

  // ── flood fill ────────────────────────────────────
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
    if (fillGemBuf.current >= 10) { incrementQuestProgress('fill_gems', fillGemBuf.current); fillGemBuf.current = 0; }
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

  // ── 셀 그리기 (row, col 기반) ──────────────────────
  const drawCellRef = useRef<(row: number, col: number) => void>(() => {});
  drawCellRef.current = (row: number, col: number) => {
    const num = selectedNumRef.current;
    if (num === null) return;
    if (row < 0 || row >= gridRows || col < 0 || col >= gridCols) return;

    const cellNum = grid[row][col];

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

    // 즉시: 햅틱/사운드 + ref 업데이트 (다음 셀 중복 체크에 사용)
    if (vibrationRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playTap(num);

    filledRef.current = { ...filledRef.current, [key]: true };

    // 색상별 채운 수 업데이트 → 이 색상이 완성됐는지 체크
    filledPerColorRef.current[num] = (filledPerColorRef.current[num] || 0) + 1;
    if (
      filledPerColorRef.current[num] >= (colorTotalsRef.current[num] || 0) &&
      pendingColorCompleteRef.current === null
    ) {
      pendingColorCompleteRef.current = num;
    }

    fillGemBuf.current++;
    if (fillGemBuf.current >= 10) { incrementQuestProgress('fill_gems', fillGemBuf.current); fillGemBuf.current = 0; }

    // 전체 도안 완성 여부
    if (Object.keys(filledRef.current).length >= totalCells && !completionShown.current) {
      pendingCompletionRef.current = true;
    }

    // React 상태 업데이트는 RAF로 배치 → 한 프레임에 여러 셀을 채워도 리렌더 1회만
    if (!pendingDrawRef.current) {
      pendingDrawRef.current = true;
      requestAnimationFrame(() => {
        pendingDrawRef.current = false;
        setFilledCells({ ...filledRef.current });
        AsyncStorage.setItem(storageKey, JSON.stringify(filledRef.current));

        // ── 색상 자동 진행 / 파트 완성 처리 (도안 완성이 아닐 때만) ──
        if (pendingColorCompleteRef.current !== null && !pendingCompletionRef.current) {
          pendingColorCompleteRef.current = null;

          const currentGroup  = colorGroupsRef.current[currentSectionRef.current] ?? [];
          const isLastSection = currentSectionRef.current >= colorGroupsRef.current.length - 1;
          const sectionDone   = currentGroup.every(
            n => (filledPerColorRef.current[n] || 0) >= (colorTotalsRef.current[n] || 0)
          );

          if (sectionDone && !isLastSection) {
            // 파트 완성 → 광고 → 다음 파트 활성화
            const nextSec = currentSectionRef.current + 1;
            showAd();
            setCurrentSection(nextSec);
            currentSectionRef.current = nextSec;
            const nextFirst = colorGroupsRef.current[nextSec]?.[0];
            if (nextFirst !== undefined) { setSelectedNum(nextFirst); selectedNumRef.current = nextFirst; }
            if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            playSelect();
          } else {
            // 일반 색상 완성 → 현재 활성 파트 안에서 다음 미완성 색 탐색
            const active = colorGroupsRef.current.slice(0, currentSectionRef.current + 1).flat();
            let nextNum: number | null = null;
            for (const n of active) {
              if ((filledPerColorRef.current[n] || 0) < (colorTotalsRef.current[n] || 0)) { nextNum = n; break; }
            }
            if (nextNum !== null) {
              setSelectedNum(nextNum);
              selectedNumRef.current = nextNum;
              if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              playSelect();
            }
          }
        } else {
          pendingColorCompleteRef.current = null;
        }

        // ── 전체 도안 완성 ──
        if (pendingCompletionRef.current) {
          pendingCompletionRef.current = false;
          completionShown.current = true;
          setConfettiVisible(true); // 🎉 confetti 시작
          if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          playComplete();
          if (fillGemBuf.current > 0) { incrementQuestProgress('fill_gems', fillGemBuf.current); fillGemBuf.current = 0; }
          incrementQuestProgress('complete_page', 1);
          earnPoints(pageId, gridCols).then(({ earned }) => {
            setEarnedCash(earned);
            setTimeout(() => { showAd(); setCompletionVisible(true); }, 600); // confetti 좀 보고 모달
          });
        }
      });
    }
  };

  // ── 페이지 좌표 → 그리드 row/col 변환 ───────────────
  // canvasPageOrigin = content area 좌상단 page 좌표 (border 제외)
  // content area 중심 = (cW/2, cH/2)
  // Animated.View 중심 = content area 중심 + (tx, ty)
  // touch local = pageXY - canvasPageOrigin
  // SVG 좌표 = (local - contentCenter - translate) / scale + baseSize/2
  const pageToGridRef = useRef<(px: number, py: number) => { row: number; col: number }>(
    () => ({ row: -1, col: -1 })
  );
  pageToGridRef.current = (pageX: number, pageY: number) => {
    const { width: cW, height: cH } = containerSizeRef.current;
    const localX = pageX - canvasPageOrigin.current.x;
    const localY = pageY - canvasPageOrigin.current.y;
    const svgX = (localX - cW / 2 - txRef.current) / scaleRef.current + baseWRef.current / 2;
    const svgY = (localY - cH / 2 - tyRef.current) / scaleRef.current + baseHRef.current / 2;
    return {
      col: Math.floor(svgX / baseCellSizeRef.current),
      row: Math.floor(svgY / baseCellSizeRef.current),
    };
  };

  // ── 줌 리셋 ──────────────────────────────────────
  const resetZoom = () => {
    scaleRef.current = 1; txRef.current = 0; tyRef.current = 0;
    Animated.parallel([
      Animated.spring(scaleAnim,      { toValue: 1, useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.spring(translateXAnim, { toValue: 0, useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.spring(translateYAnim, { toValue: 0, useNativeDriver: true, tension: 120, friction: 8 }),
    ]).start();
  };

  // ── PanResponder: 한 손가락 = 그리기, 두 손가락 = 핀치/패닝 ──
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder:  () => true,

    onPanResponderGrant: (evt) => {
      lastCellRef.current    = null;
      lastDistRef.current    = null;
      lastMidRef.current     = null;
      lastDrawRowRef.current = null;
      lastDrawColRef.current = null;
      isMultiRef.current     = evt.nativeEvent.touches.length >= 2;

      if (!isMultiRef.current && selectedNumRef.current !== null) {
        const t = evt.nativeEvent.touches[0];
        const { row, col } = pageToGridRef.current(t.pageX, t.pageY);
        lastDrawRowRef.current = row;
        lastDrawColRef.current = col;
        drawCellRef.current(row, col);
      }
    },

    onPanResponderMove: (evt) => {
      const touches = evt.nativeEvent.touches;

      if (touches.length >= 2) {
        // ── 핀치 줌 + 패닝 ──
        isMultiRef.current  = true;
        lastCellRef.current = null;

        const t0 = touches[0];
        const t1 = touches[1];
        const dist  = Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY);
        const midPX = (t0.pageX + t1.pageX) / 2;
        const midPY = (t0.pageY + t1.pageY) / 2;

        if (lastDistRef.current !== null && lastMidRef.current !== null) {
          const { width: cW, height: cH } = containerSizeRef.current;

          // 새 스케일 계산
          const ratio    = dist / lastDistRef.current;
          const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scaleRef.current * ratio));

          // 핀치 중심점에서 줌 (midpoint 기준 좌표 유지)
          const midLX = midPX - canvasPageOrigin.current.x;
          const midLY = midPY - canvasPageOrigin.current.y;
          const scaleRatio = newScale / scaleRef.current;
          const panDX = midPX - lastMidRef.current.px;
          const panDY = midPY - lastMidRef.current.py;

          // midpoint 아래 SVG 좌표가 변환 후에도 동일하게 유지되도록 tx 보정
          const newTx = (midLX - cW / 2) * (1 - scaleRatio) + txRef.current * scaleRatio + panDX;
          const newTy = (midLY - cH / 2) * (1 - scaleRatio) + tyRef.current * scaleRatio + panDY;

          // 패닝 경계 클램핑 (SVG가 화면 밖으로 완전히 나가지 않게)
          const maxTx = Math.max(0, (baseWRef.current * newScale - cW) / 2);
          const maxTy = Math.max(0, (baseHRef.current * newScale - cH) / 2);

          // ref는 즉시 업데이트 (다음 프레임 계산에 사용)
          scaleRef.current = newScale;
          txRef.current    = Math.max(-maxTx, Math.min(maxTx, newTx));
          tyRef.current    = Math.max(-maxTy, Math.min(maxTy, newTy));

          // Animated 업데이트는 RAF로 스로틀 (프레임당 최대 1회)
          if (pinchRafRef.current !== null) cancelAnimationFrame(pinchRafRef.current);
          pinchRafRef.current = requestAnimationFrame(() => {
            pinchRafRef.current = null;
            scaleAnim.setValue(scaleRef.current);
            translateXAnim.setValue(txRef.current);
            translateYAnim.setValue(tyRef.current);
          });
        }

        lastDistRef.current = dist;
        lastMidRef.current  = { px: midPX, py: midPY };

      } else if (touches.length === 1 && !isMultiRef.current) {
        // ── 한 손가락 그리기 (보간으로 빈 칸 방지) ──
        const t = touches[0];
        const { row, col } = pageToGridRef.current(t.pageX, t.pageY);

        const prevRow = lastDrawRowRef.current;
        const prevCol = lastDrawColRef.current;

        if (prevRow !== null && prevCol !== null) {
          // 이전 위치 → 현재 위치 사이 모든 셀을 직선으로 채움
          const dr    = Math.abs(row - prevRow);
          const dc    = Math.abs(col - prevCol);
          const steps = Math.max(dr, dc);
          if (steps === 0) {
            drawCellRef.current(row, col);
          } else {
            for (let i = 1; i <= steps; i++) {
              const p  = i / steps;
              const ir = Math.round(prevRow + (row - prevRow) * p);
              const ic = Math.round(prevCol + (col - prevCol) * p);
              drawCellRef.current(ir, ic);
            }
          }
        } else {
          drawCellRef.current(row, col);
        }

        lastDrawRowRef.current = row;
        lastDrawColRef.current = col;
      }
    },

    onPanResponderRelease: () => {
      lastCellRef.current    = null;
      lastDistRef.current    = null;
      lastMidRef.current     = null;
      lastDrawRowRef.current = null;
      lastDrawColRef.current = null;
      isMultiRef.current     = false;
    },
  }), []); // refs 만 사용하므로 deps 불필요

  // ── 초기화 ───────────────────────────────────────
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

  // ── 아이템 핸들러 ─────────────────────────────────
  const handleMagnifier = async () => {
    if (selectedNum === null) { Alert.alert('색상을 먼저 선택해주세요!'); return; }
    const num = selectedNum;
    const action = () => {
      if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
      setHintNum(num);
      hintTimerRef.current = setTimeout(() => setHintNum(null), 5000);
    };
    const used = await consumeItem('magnifier');
    if (used) { action(); } else { showRewardedAd(action); }
  };

  const handleBucket = async () => {
    if (selectedNum === null) { Alert.alert('색상을 먼저 선택해주세요!'); return; }
    const used = await consumeItem('bucket');
    if (used) { setItemMode('bucket'); } else { showRewardedAd(() => setItemMode('bucket')); }
  };

  const handleWand = async () => {
    if (selectedNum === null) { Alert.alert('색상을 먼저 선택해주세요!'); return; }
    const num = selectedNum;
    const action = () => {
      const keys: string[] = [];
      for (let r = 0; r < gridRows; r++)
        for (let c = 0; c < gridCols; c++) {
          const key = `${r}_${c}`;
          if (grid[r][c] === num && !filledRef.current[key]) keys.push(key);
        }
      if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      applyFill(keys);
    };
    const used = await consumeItem('wand');
    if (used) { action(); } else { showRewardedAd(action); }
  };

  const filledCount = Object.keys(filledCells).length;
  const progress    = totalCells > 0 ? filledCount / totalCells : 0;

  return (
    <View style={styles.container}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>

        {/* ── 헤더 ── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { showAd(); onBack(); }} style={styles.headerIconBtn}>
            <MaterialCommunityIcons name="chevron-left" size={22} color="#1E293B" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <View style={styles.headerTitleRow}>
              <Text style={styles.headerTitle} numberOfLines={1}>{page.title}</Text>
              {colorGroups.length > 1 && (
                <View style={styles.partBadge}>
                  <Text style={styles.partBadgeText}>파트 {currentSection + 1}/{colorGroups.length}</Text>
                </View>
              )}
            </View>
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

        {/* ── 서브 바 ── */}
        <View style={styles.subBar}>
          <TouchableOpacity onPress={resetZoom} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="arrow-collapse-all" size={16} color="#64748B" />
            <Text style={styles.subBarText}>원래 크기</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setGuideVisible(true)} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="help-circle-outline" size={16} color="#64748B" />
            <Text style={styles.subBarText}>도움말</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleReset} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="refresh" size={16} color="#64748B" />
            <Text style={styles.subBarText}>초기화</Text>
          </TouchableOpacity>
          <Text style={styles.zoomHint}>🤏 두 손가락으로 줌/이동</Text>
        </View>

        {/* ── 픽셀 그리드 ── */}
        <View style={styles.canvasOuter}>
          {/*
            canvasInner: border + shadow 담당, overflow hidden으로 클리핑
            onLayout에서 border를 제외한 콘텐츠 크기를 계산
            panHandlers를 여기에 붙여서 전체 캔버스 영역 터치를 잡음
          */}
          <View
            ref={canvasRef}
            style={styles.canvasInner}
            onLayout={(e) => {
              const { width: lw, height: lh } = e.nativeEvent.layout;
              // border 10px 양쪽 제외 → 실제 콘텐츠 크기
              const cw = lw - CANVAS_BORDER * 2;
              const ch = lh - CANVAS_BORDER * 2;
              setContainerSize({ width: cw, height: ch });
              containerSizeRef.current = { width: cw, height: ch };
              // page 좌표 측정 (border 포함 좌상단 + border 오프셋 = 콘텐츠 좌상단)
              canvasRef.current?.measure((_x, _y, _mw, _mh, pageX, pageY) => {
                canvasPageOrigin.current = {
                  x: pageX + CANVAS_BORDER,
                  y: pageY + CANVAS_BORDER,
                };
              });
            }}
            {...panResponder.panHandlers}
          >
            {/* Animated.View: scale + translate 변환 적용 */}
            {/* renderToHardwareTextureAndroid: 뷰를 GPU 텍스처로 캐싱 → 핀치/패닝 시 GPU가 transform 처리 */}
            <Animated.View
              renderToHardwareTextureAndroid
              style={{
                width: baseW,
                height: baseH,
                transform: [
                  { translateX: translateXAnim },
                  { translateY: translateYAnim },
                  { scale: scaleAnim },
                ],
              }}
            >
              <PixelGrid
                grid={grid}
                numberColors={numberColors}
                filledCells={filledCells}
                cellSize={baseCellSize}
                selectedNum={selectedNum}
                hintNum={hintNum}
                activeNums={colorGroups.length > 1 ? activeNumsSet : undefined}
                cellStyle="mosaic"
              />
            </Animated.View>
          </View>
          {/* 미니맵: 우하단 절대 위치 / 탭 시 줌 리셋 */}
          <MiniMap
            grid={grid}
            numberColors={numberColors}
            filledCells={filledCells}
            activeNums={colorGroups.length > 1 ? activeNumsSet : undefined}
            onPress={resetZoom}
          />
        </View>

        {/* ── 툴 버튼 ── */}
        <View style={styles.toolRow}>
          <View style={styles.toolItem}>
            <View>
              <TouchableOpacity
                style={[styles.toolBtn, hintNum !== null && styles.toolBtnActive]}
                onPress={handleMagnifier}
              >
                <MaterialCommunityIcons name="magnify" size={22} color={hintNum !== null ? '#9333EA' : '#475569'} />
              </TouchableOpacity>
              {inventory.magnifier > 0 && (
                <View style={styles.badge}><Text style={styles.badgeText}>{inventory.magnifier}</Text></View>
              )}
            </View>
            <Text style={styles.toolLabel}>힌트</Text>
          </View>

          <View style={styles.toolItem}>
            <View>
              <TouchableOpacity
                style={[styles.toolBtn, itemMode === 'bucket' && styles.toolBtnActive]}
                onPress={handleBucket}
              >
                <MaterialCommunityIcons name="bucket" size={22} color={itemMode === 'bucket' ? '#9333EA' : '#475569'} />
              </TouchableOpacity>
              {inventory.bucket > 0 && (
                <View style={styles.badge}><Text style={styles.badgeText}>{inventory.bucket}</Text></View>
              )}
            </View>
            <Text style={styles.toolLabel}>채우기</Text>
          </View>

          <View style={styles.toolItem}>
            <View>
              <TouchableOpacity style={styles.toolBtn} onPress={handleWand}>
                <MaterialCommunityIcons name="auto-fix" size={22} color="#475569" />
              </TouchableOpacity>
              {inventory.wand > 0 && (
                <View style={styles.badge}><Text style={styles.badgeText}>{inventory.wand}</Text></View>
              )}
            </View>
            <Text style={styles.toolLabel}>자동</Text>
          </View>
        </View>
        <Text style={styles.toolAdHint}>
          {inventory.magnifier + inventory.bucket + inventory.wand > 0
            ? '💎 보유 아이템 우선 사용 · 소진 시 광고'
            : '📺 광고 보고 사용 · 스토어에서 아이템 구매 가능'}
        </Text>

        {/* ── 팔레트 시트 ── */}
        <View style={styles.paletteSheet}>
          <ColorSelector
            numberColors={numberColors}
            grid={grid}
            filledCells={filledCells}
            selectedNum={selectedNum}
            onSelect={num => { playSelect(); setSelectedNum(prev => prev === num ? null : num); }}
            activeNums={colorGroups.length > 1 ? activeNumsSet : undefined}
          />
          <View style={styles.banner}>
            <BannerAd unitId={BANNER_ID} size={BannerAdSize.BANNER} />
          </View>
        </View>

      </SafeAreaView>

      {gemVisible && (
        <GoldenGemPopup
          position={gemPosition}
          onCatch={handleGemCatch}
          onExpire={handleGemExpire}
        />
      )}

      {/* 🎉 완성 confetti — pointerEvents none이라 터치 차단 없음 */}
      {confettiVisible && (
        <ConfettiEffect onComplete={() => setConfettiVisible(false)} />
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
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter:   { flex: 1, alignItems: 'center' },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerTitle:    { color: '#1E293B', fontSize: 15, fontWeight: '800' },
  partBadge: {
    backgroundColor: '#F3E8FF',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#D8B4FE',
  },
  partBadgeText: { color: '#7C3AED', fontSize: 9, fontWeight: '800' },
  headerSubRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  headerSub:    { color: '#9333EA', fontSize: 10, fontWeight: '800' },
  headerDot:    { width: 3, height: 3, borderRadius: 2, backgroundColor: '#D8B4FE' },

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
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: '#fff', borderRadius: 10,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  subBarText: { color: '#64748B', fontSize: 11, fontWeight: '600' },
  zoomHint:   { color: '#94A3B8', fontSize: 10, marginLeft: 'auto' as any },

  // canvasOuter: 남은 공간을 모두 차지
  canvasOuter: {
    flex: 1,
    padding: CANVAS_PADDING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // canvasInner: flex:1로 높이를 채움 → 도안 잘림 없음
  // alignItems/justifyContent: center → Animated.View를 중앙 정렬
  canvasInner: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 32,
    borderWidth: CANVAS_BORDER,
    borderColor: '#fff',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },

  toolRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  toolItem: { alignItems: 'center', gap: 6 },
  toolBtn: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6,
    elevation: 2,
  },
  toolBtnActive: { backgroundColor: '#F3E8FF', borderColor: '#9333EA' },
  toolLabel: { color: '#64748B', fontSize: 10, fontWeight: '700', marginTop: 6 },
  toolAdHint: { color: '#CBD5E1', fontSize: 9, textAlign: 'center', marginTop: -4, marginBottom: 4 },
  badge: {
    position: 'absolute', top: -5, right: -5,
    backgroundColor: '#D946EF', borderRadius: 8,
    minWidth: 18, height: 18,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 3, borderWidth: 1.5, borderColor: '#F4F6FB',
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  paletteSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32, borderTopRightRadius: 32,
    paddingTop: 16, paddingBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.05, shadowRadius: 20,
    elevation: 12,
    borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.04)',
  },
  banner: { alignItems: 'center', paddingVertical: 4 },
});
