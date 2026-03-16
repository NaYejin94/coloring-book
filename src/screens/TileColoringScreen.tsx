/**
 * 단일 타일 컬러링 화면
 * - 기존 ColoringScreen과 동일한 게임 로직
 * - 저장 키: canvas_${canvasId}_tile_${tileIndex}
 * - 상단 우측: 전체 캔버스 진행 섬네일
 */
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, PanResponder, StyleSheet, Animated,
  Dimensions, SafeAreaView, Alert, Platform, StatusBar, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Rect } from 'react-native-svg';
import { CanvasMeta } from '../types';
import PixelGrid from '../components/PixelGrid';
import ColorSelector from '../components/ColorSelector';
import CompletionModal from '../components/CompletionModal';
import ConfettiEffect from '../components/ConfettiEffect';
import { BannerAd, BannerAdSize, BANNER_ID, useInterstitialAd, useRewardedAd } from '../hooks/useAds';
import { useSound } from '../hooks/useSound';
import { useSettings } from '../hooks/useSettings';
import { usePoints } from '../hooks/usePoints';

const { width, height } = Dimensions.get('window');
const CANVAS_PADDING = 16;
const CANVAS_BORDER  = 10;
const STATUS_H = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const MAX_GRID_H = height * 0.52;
const MIN_SCALE = 0.9, MAX_SCALE = 8;
const INIT_CW = width - CANVAS_PADDING * 2 - CANVAS_BORDER * 2;
const INIT_CH = MAX_GRID_H - CANVAS_BORDER * 2;

interface Props {
  canvas: CanvasMeta;
  tileIndex: number;
  onBack: () => void;
  onReady?: () => void;
}

// ── 전체 캔버스 미니맵 (우상단 섬네일) ──────────────────────────────
interface MiniMapProps {
  canvas: CanvasMeta;
  currentTileIndex: number;
  completedSet: Set<number>;
}
const MiniMap = React.memo(function MiniMap({ canvas, currentTileIndex, completedSet }: MiniMapProps) {
  const SIZE = 72;
  const cw = SIZE / canvas.tileCols;
  const ch = SIZE * (canvas.tileRows / canvas.tileCols) / canvas.tileRows;
  const tileH = (SIZE * canvas.tileRows / canvas.tileCols) / canvas.tileRows;

  return (
    <View style={miniStyles.container}>
      <Svg width={SIZE} height={SIZE * canvas.tileRows / canvas.tileCols}>
        {canvas.tiles.map(t => {
          const tr = Math.floor(t.tileIndex / canvas.tileCols);
          const tc = t.tileIndex % canvas.tileCols;
          const isCurrent   = t.tileIndex === currentTileIndex;
          const isCompleted = completedSet.has(t.tileIndex);
          return (
            <Rect
              key={t.tileIndex}
              x={tc * cw} y={tr * tileH}
              width={cw} height={tileH}
              fill={isCurrent ? '#9333ea' : isCompleted ? '#a78bfa' : 'rgba(255,255,255,0.15)'}
              stroke="rgba(255,255,255,0.2)" strokeWidth={0.3}
            />
          );
        })}
      </Svg>
    </View>
  );
});
const miniStyles = StyleSheet.create({
  container: {
    borderRadius: 8, overflow: 'hidden',
    borderWidth: 1.5, borderColor: 'rgba(147,51,234,0.5)',
  },
});

// ── 메인 ─────────────────────────────────────────────────────────────
export default function TileColoringScreen({ canvas, tileIndex, onBack, onReady }: Props) {
  const tile = canvas.tiles[tileIndex];
  if (!tile) return null;

  useEffect(() => { onReady?.(); }, []);

  const { numberColors } = canvas;
  const { grid } = tile;
  const gridRows = grid.length;
  const gridCols = grid[0]?.length ?? 1;

  const totalCells = useMemo(() => {
    let n = 0; grid.forEach(r => r.forEach(v => { if (v>0) n++; })); return n;
  }, [grid]);

  const colorTotals = useMemo(() => {
    const t: Record<number,number> = {};
    grid.forEach(r => r.forEach(v => { if (v>0) t[v] = (t[v]||0)+1; }));
    return t;
  }, [grid]);
  const colorTotalsRef = useRef(colorTotals);
  colorTotalsRef.current = colorTotals;

  const storageKey = `canvas_${canvas.id}_tile_${tileIndex}`;

  // ── 상태 ────────────────────────────────────────
  const [filledCells,       setFilledCells]       = useState<Record<string,boolean>>({});
  const [selectedNum,       setSelectedNum]        = useState<number|null>(null);
  const [completionVisible, setCompletionVisible]  = useState(false);
  const [earnedCash,        setEarnedCash]         = useState(0);
  const [confettiVisible,   setConfettiVisible]    = useState(false);
  const [completedSet,      setCompletedSet]       = useState<Set<number>>(new Set());

  // ── transform ───────────────────────────────────
  const scaleAnim      = useRef(new Animated.Value(1)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(0)).current;
  const scaleRef = useRef(1), txRef = useRef(0), tyRef = useRef(0);

  // ── 레이아웃 ─────────────────────────────────────
  const [containerSize, setContainerSize] = useState({ width: INIT_CW, height: INIT_CH });
  const containerSizeRef = useRef({ width: INIT_CW, height: INIT_CH });
  const canvasRef        = useRef<View>(null);
  const canvasOrigin     = useRef({ x: 0, y: 0 });

  const baseCellSize = Math.min(containerSize.width/gridCols, containerSize.height/gridRows);
  const baseW = baseCellSize * gridCols;
  const baseH = baseCellSize * gridRows;
  const baseCellSizeRef = useRef(baseCellSize); baseCellSizeRef.current = baseCellSize;
  const baseWRef = useRef(baseW); baseWRef.current = baseW;
  const baseHRef = useRef(baseH); baseHRef.current = baseH;

  // ── 드로잉 refs ──────────────────────────────────
  const filledRef            = useRef(filledCells); filledRef.current = filledCells;
  const selectedRef          = useRef(selectedNum); selectedRef.current = selectedNum;
  const filledPerColorRef    = useRef<Record<number,number>>({});
  const lastCellRef          = useRef<string|null>(null);
  const lastDrawRowRef       = useRef<number|null>(null);
  const lastDrawColRef       = useRef<number|null>(null);
  const pendingDrawRef       = useRef(false);
  const pendingCompletionRef = useRef(false);
  const pendingColorRef      = useRef<number|null>(null);
  const completionShown      = useRef(false);
  const lastDistRef          = useRef<number|null>(null);
  const lastMidRef           = useRef<{px:number;py:number}|null>(null);
  const isMultiRef           = useRef(false);
  const pinchRafRef          = useRef<number|null>(null);

  const { show: showAd }         = useInterstitialAd();
  const { show: showRewardedAd } = useRewardedAd();
  const { playTap, playComplete, playSelect, playBgMusic, stopBgMusic } = useSound();
  const { settings }             = useSettings();
  const { totalPoints, earnPoints, addBonus } = usePoints();
  const vibrationRef = useRef(settings.vibrationEnabled);
  vibrationRef.current = settings.vibrationEnabled;

  // 배경음 (마운트 시 재생, 언마운트 시 정지)
  useEffect(() => {
    const timer = setTimeout(() => playBgMusic(), 600);
    return () => { clearTimeout(timer); stopBgMusic(); };
  }, []);

  // 초기화
  useEffect(() => {
    completionShown.current = false;
    lastCellRef.current = null;
    scaleRef.current = 1; txRef.current = 0; tyRef.current = 0;
    scaleAnim.setValue(1); translateXAnim.setValue(0); translateYAnim.setValue(0);
    filledPerColorRef.current = {};

    AsyncStorage.getItem(storageKey).then(data => {
      const saved: Record<string,boolean> = data ? JSON.parse(data) : {};
      setFilledCells(saved); filledRef.current = saved;
      const pc: Record<number,number> = {};
      Object.keys(saved).forEach(key => {
        const sep = key.indexOf('_');
        const r = parseInt(key.slice(0,sep),10), c = parseInt(key.slice(sep+1),10);
        if (r>=0 && r<gridRows && c>=0 && c<gridCols) {
          const n = grid[r][c]; if (n>0) pc[n] = (pc[n]||0)+1;
        }
      });
      filledPerColorRef.current = pc;
    });

    // 완성된 타일 목록 로드 (미니맵용)
    const keys = canvas.tiles.map(t => `canvas_${canvas.id}_tile_${t.tileIndex}`);
    AsyncStorage.multiGet(keys).then(vals => {
      const done = new Set<number>();
      vals.forEach(([key, val]) => {
        if (!val) return;
        const idx = parseInt(key.split('_tile_')[1], 10);
        const tile = canvas.tiles[idx];
        if (!tile) return;
        const total = tile.grid.reduce((s,r) => s+r.filter(v=>v>0).length, 0);
        if (Object.keys(JSON.parse(val)).length >= total && total>0) done.add(idx);
      });
      setCompletedSet(done);
    });

    const firstNum = Math.min(...Object.keys(colorTotals).map(Number));
    setSelectedNum(firstNum); selectedRef.current = firstNum;
  }, [tileIndex]);

  // 완성 처리
  const handleCompletion = useCallback(() => {
    completionShown.current = true;
    setConfettiVisible(true);
    if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    playComplete();
    earnPoints(`${canvas.id}_tile_${tileIndex}`, gridCols).then(({ earned }) => {
      setEarnedCash(earned);
      setTimeout(() => { showAd(); setCompletionVisible(true); }, 600);
    });
    setCompletedSet(prev => new Set([...prev, tileIndex]));
  }, [tileIndex, gridCols]);

  // 셀 그리기
  const drawCellRef = useRef<(row: number, col: number) => void>(() => {});
  drawCellRef.current = (row, col) => {
    const num = selectedRef.current;
    if (num===null) return;
    if (row<0||row>=gridRows||col<0||col>=gridCols) return;
    const cellNum = grid[row][col];
    if (cellNum!==num) return;
    const key = `${row}_${col}`;
    if (key===lastCellRef.current) return;
    lastCellRef.current = key;
    if (filledRef.current[key]) return;

    if (vibrationRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playTap(num);
    filledRef.current = { ...filledRef.current, [key]: true };
    filledPerColorRef.current[num] = (filledPerColorRef.current[num]||0)+1;
    if (filledPerColorRef.current[num] >= (colorTotalsRef.current[num]||0) && pendingColorRef.current===null)
      pendingColorRef.current = num;
    if (Object.keys(filledRef.current).length >= totalCells && !completionShown.current)
      pendingCompletionRef.current = true;

    if (!pendingDrawRef.current) {
      pendingDrawRef.current = true;
      requestAnimationFrame(() => {
        pendingDrawRef.current = false;
        setFilledCells({ ...filledRef.current });
        AsyncStorage.setItem(storageKey, JSON.stringify(filledRef.current));

        if (pendingColorRef.current!==null && !pendingCompletionRef.current) {
          const done = pendingColorRef.current; pendingColorRef.current = null;
          const all = Object.keys(colorTotalsRef.current).map(Number).sort((a,b)=>a-b);
          const idx = all.indexOf(done);
          let next: number|null = null;
          for (let i=1; i<all.length; i++) {
            const c = all[(idx+i)%all.length];
            if ((filledPerColorRef.current[c]||0) < (colorTotalsRef.current[c]||0)) { next=c; break; }
          }
          if (next!==null) { setSelectedNum(next); selectedRef.current=next; if (vibrationRef.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); playSelect(); }
        } else { pendingColorRef.current = null; }

        if (pendingCompletionRef.current) { pendingCompletionRef.current = false; handleCompletion(); }
      });
    }
  };

  // 좌표 변환
  const pageToGridRef = useRef<(px:number,py:number)=>{row:number;col:number}>(() => ({row:-1,col:-1}));
  pageToGridRef.current = (pageX, pageY) => {
    const { width: cW, height: cH } = containerSizeRef.current;
    const lx = pageX - canvasOrigin.current.x;
    const ly = pageY - canvasOrigin.current.y;
    const sx = (lx - cW/2 - txRef.current) / scaleRef.current + baseWRef.current/2;
    const sy = (ly - cH/2 - tyRef.current) / scaleRef.current + baseHRef.current/2;
    return { col: Math.floor(sx/baseCellSizeRef.current), row: Math.floor(sy/baseCellSizeRef.current) };
  };

  const resetZoom = () => {
    scaleRef.current=1; txRef.current=0; tyRef.current=0;
    Animated.parallel([
      Animated.spring(scaleAnim,      { toValue:1, useNativeDriver:true, tension:120, friction:8 }),
      Animated.spring(translateXAnim, { toValue:0, useNativeDriver:true, tension:120, friction:8 }),
      Animated.spring(translateYAnim, { toValue:0, useNativeDriver:true, tension:120, friction:8 }),
    ]).start();
  };

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder:  () => true,
    onPanResponderGrant: (evt) => {
      lastCellRef.current=null; lastDistRef.current=null; lastMidRef.current=null;
      lastDrawRowRef.current=null; lastDrawColRef.current=null;
      isMultiRef.current = evt.nativeEvent.touches.length>=2;
      if (!isMultiRef.current && selectedRef.current!==null) {
        const t = evt.nativeEvent.touches[0];
        const { row, col } = pageToGridRef.current(t.pageX, t.pageY);
        lastDrawRowRef.current=row; lastDrawColRef.current=col;
        drawCellRef.current(row, col);
      }
    },
    onPanResponderMove: (evt) => {
      const touches = evt.nativeEvent.touches;
      if (touches.length>=2) {
        isMultiRef.current=true; lastCellRef.current=null;
        const t0=touches[0], t1=touches[1];
        const dist = Math.hypot(t1.pageX-t0.pageX, t1.pageY-t0.pageY);
        const midPX=(t0.pageX+t1.pageX)/2, midPY=(t0.pageY+t1.pageY)/2;
        if (lastDistRef.current!==null && lastMidRef.current!==null) {
          const { width:cW, height:cH } = containerSizeRef.current;
          const ratio = dist/lastDistRef.current;
          const ns = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scaleRef.current*ratio));
          const midLX=midPX-canvasOrigin.current.x, midLY=midPY-canvasOrigin.current.y;
          const sr=ns/scaleRef.current;
          const pdx=midPX-lastMidRef.current.px, pdy=midPY-lastMidRef.current.py;
          const ntx=(midLX-cW/2)*(1-sr)+txRef.current*sr+pdx;
          const nty=(midLY-cH/2)*(1-sr)+tyRef.current*sr+pdy;
          const maxTx=Math.max(0,(baseWRef.current*ns-cW)/2);
          const maxTy=Math.max(0,(baseHRef.current*ns-cH)/2);
          scaleRef.current=ns;
          txRef.current=Math.max(-maxTx,Math.min(maxTx,ntx));
          tyRef.current=Math.max(-maxTy,Math.min(maxTy,nty));
          if (pinchRafRef.current!==null) cancelAnimationFrame(pinchRafRef.current);
          pinchRafRef.current = requestAnimationFrame(() => {
            pinchRafRef.current=null;
            scaleAnim.setValue(scaleRef.current);
            translateXAnim.setValue(txRef.current);
            translateYAnim.setValue(tyRef.current);
          });
        }
        lastDistRef.current=dist; lastMidRef.current={px:midPX,py:midPY};
      } else if (touches.length===1 && !isMultiRef.current) {
        const t=touches[0];
        const {row,col}=pageToGridRef.current(t.pageX,t.pageY);
        const pr=lastDrawRowRef.current, pc=lastDrawColRef.current;
        if (pr!==null && pc!==null) {
          const dr=Math.abs(row-pr), dc=Math.abs(col-pc), steps=Math.max(dr,dc);
          if (steps===0) { drawCellRef.current(row,col); }
          else { for (let i=1;i<=steps;i++) { const p=i/steps; drawCellRef.current(Math.round(pr+(row-pr)*p), Math.round(pc+(col-pc)*p)); } }
        } else { drawCellRef.current(row,col); }
        lastDrawRowRef.current=row; lastDrawColRef.current=col;
      }
    },
    onPanResponderRelease: () => {
      lastCellRef.current=null; lastDistRef.current=null; lastMidRef.current=null;
      lastDrawRowRef.current=null; lastDrawColRef.current=null; isMultiRef.current=false;
    },
  }), []);

  const filledCount  = Object.keys(filledCells).length;
  const progress     = totalCells>0 ? filledCount/totalCells : 0;
  const tileRow      = Math.floor(tileIndex / canvas.tileCols) + 1;
  const tileCol      = (tileIndex % canvas.tileCols) + 1;

  return (
    <View style={styles.container}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_H }]}>

        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { showAd(); onBack(); }} style={styles.iconBtn}>
            <MaterialCommunityIcons name="chevron-left" size={22} color="#1E293B" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>{canvas.title}</Text>
            <View style={styles.headerSubRow}>
              <Text style={styles.headerSub}>
                {tileRow}행 {tileCol}열 타일 · {Math.round(progress*100)}% 완료
              </Text>
            </View>
          </View>
          {/* 미니맵 */}
          <MiniMap canvas={canvas} currentTileIndex={tileIndex} completedSet={completedSet} />
        </View>

        {/* 서브바 */}
        <View style={styles.subBar}>
          <TouchableOpacity onPress={resetZoom} style={styles.subBarBtn}>
            <MaterialCommunityIcons name="arrow-collapse-all" size={16} color="#64748B" />
            <Text style={styles.subBarText}>원래 크기</Text>
          </TouchableOpacity>
          <View style={styles.tileInfo}>
            <Text style={styles.tileInfoText}>
              타일 {tileIndex+1} / {canvas.tiles.filter(t => t.grid.some(r => r.some(v => v > 0))).length}
            </Text>
            <Text style={styles.tileInfoText}>
              ({canvas.tiles.filter(t => t.grid.some(r => r.some(v => v > 0))).length - completedSet.size} 남음)
            </Text>
          </View>
          <Text style={styles.zoomHint}>🤏 핀치 줌</Text>
        </View>

        {/* 픽셀 그리드 */}
        <View style={styles.canvasOuter}>
          <View
            ref={canvasRef}
            style={styles.canvasInner}
            onLayout={e => {
              const { width: lw, height: lh } = e.nativeEvent.layout;
              const cw=lw-CANVAS_BORDER*2, ch=lh-CANVAS_BORDER*2;
              setContainerSize({width:cw,height:ch});
              containerSizeRef.current={width:cw,height:ch};
              canvasRef.current?.measure((_x,_y,_mw,_mh,px,py) => {
                canvasOrigin.current={x:px+CANVAS_BORDER,y:py+CANVAS_BORDER};
              });
            }}
            {...panResponder.panHandlers}
          >
            <Animated.View
              renderToHardwareTextureAndroid
              style={{
                width: baseW, height: baseH,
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
              />
            </Animated.View>
          </View>
        </View>

        {/* 팔레트 */}
        <View style={styles.paletteSheet}>
          <ColorSelector
            numberColors={numberColors}
            grid={grid}
            filledCells={filledCells}
            selectedNum={selectedNum}
            onSelect={num => { playSelect(); setSelectedNum(prev => prev===num ? null : num); }}
          />
          <View style={styles.banner}>
            <BannerAd unitId={BANNER_ID} size={BannerAdSize.BANNER} />
          </View>
        </View>

      </SafeAreaView>

      {confettiVisible && <ConfettiEffect onComplete={() => setConfettiVisible(false)} />}

      <CompletionModal
        visible={completionVisible}
        page={{ id: `${canvas.id}_tile_${tileIndex}`, title: `${canvas.title} - 타일 ${tileIndex+1}`, subtitle: canvas.subtitle, grid, numberColors, theme: '자연힐링', difficulty: 'detailed' }}
        earnedCash={earnedCash}
        totalCash={totalPoints}
        onWatchAd={onRewarded => showRewardedAd(onRewarded)}
        onBonusEarned={bonus => addBonus(bonus)}
        onClose={() => setCompletionVisible(false)}
        onBackToGallery={() => { setCompletionVisible(false); onBack(); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#F4F6FB' },
  safe:      { flex:1 },

  header: {
    flexDirection:'row', alignItems:'center', justifyContent:'space-between',
    paddingHorizontal:16, paddingVertical:10,
    backgroundColor:'#fff',
    borderBottomWidth:1, borderBottomColor:'rgba(0,0,0,0.04)',
    elevation:2,
  },
  iconBtn: {
    width:36, height:36, borderRadius:12,
    backgroundColor:'#F8FAFC', alignItems:'center', justifyContent:'center',
  },
  headerCenter: { flex:1, alignItems:'center', marginHorizontal:8 },
  headerTitle:  { color:'#1E293B', fontSize:14, fontWeight:'800' },
  headerSubRow: { flexDirection:'row', alignItems:'center', marginTop:2 },
  headerSub:    { color:'#9333EA', fontSize:10, fontWeight:'700' },

  subBar: {
    flexDirection:'row', alignItems:'center',
    paddingHorizontal:16, paddingVertical:5, gap:8,
    backgroundColor:'#F8FAFC',
    borderBottomWidth:1, borderBottomColor:'rgba(0,0,0,0.03)',
  },
  subBarBtn: {
    flexDirection:'row', alignItems:'center', gap:3,
    paddingHorizontal:10, paddingVertical:4,
    backgroundColor:'#fff', borderRadius:10,
    borderWidth:1, borderColor:'#E2E8F0',
  },
  subBarText:   { color:'#64748B', fontSize:11, fontWeight:'600' },
  tileInfo:     { flexDirection:'row', gap:4 },
  tileInfoText: { color:'#94A3B8', fontSize:10 },
  zoomHint:     { color:'#94A3B8', fontSize:10, marginLeft:'auto' as any },

  canvasOuter: {
    flex:1, padding:CANVAS_PADDING,
    alignItems:'center', justifyContent:'center',
  },
  canvasInner: {
    flex:1, width:'100%',
    backgroundColor:'#fff', borderRadius:24,
    borderWidth:CANVAS_BORDER, borderColor:'#fff',
    overflow:'hidden', alignItems:'center', justifyContent:'center',
    shadowColor:'#64748B', shadowOffset:{width:0,height:8},
    shadowOpacity:0.12, shadowRadius:24, elevation:8,
  },

  paletteSheet: {
    backgroundColor:'#fff',
    borderTopLeftRadius:28, borderTopRightRadius:28,
    paddingTop:14, paddingBottom:6,
    shadowColor:'#000', shadowOffset:{width:0,height:-6},
    shadowOpacity:0.05, shadowRadius:16, elevation:12,
    borderTopWidth:1, borderTopColor:'rgba(0,0,0,0.04)',
  },
  banner: { alignItems:'center', paddingVertical:4 },
});
