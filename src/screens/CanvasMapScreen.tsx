/**
 * 모자이크 캔버스 전체 지도 화면
 * - 80개 타일을 10×8 격자로 표시
 * - 완성된 타일: 컬러, 미완성: 흑백/흐림
 * - 타일 탭 → TileColoringScreen
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Dimensions, SafeAreaView, Platform, StatusBar, Animated,
  Alert, Image, ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Rect } from 'react-native-svg';
import { CanvasMeta, TileItem } from '../types';
import ImageProcessor, { ImageProcessorRef } from '../components/ImageProcessor';

const { width } = Dimensions.get('window');
const STATUS_H   = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const H_PADDING  = 16;

interface Props {
  canvas: CanvasMeta;
  onBack: () => void;
  onSelectTile: (tileIndex: number, resolvedCanvas: CanvasMeta) => void;
  refreshKey?: number;
  onReady?: () => void;
}

// ── 타일 하나를 작은 SVG로 렌더 (지도 뷰용, 텍스트 없음) ────────────
interface MiniTileProps {
  grid: number[][];
  numberColors: Record<number, string>;
  filledCells: Record<string, boolean>;
  cellSize: number;
  completed: boolean;
  dimmed: boolean;   // 미완성 타일: 흐리게
}

function hexToRgb(hex: string): [number,number,number] {
  const c = hex.replace('#','');
  return [parseInt(c.slice(0,2),16), parseInt(c.slice(2,4),16), parseInt(c.slice(4,6),16)];
}
function toGray(hex: string): string {
  const [r,g,b] = hexToRgb(hex);
  const g2 = Math.round(0.299*r + 0.587*g + 0.114*b);
  return `rgb(${g2},${g2},${g2})`;
}
function lighten(hex: string, t: number): string {
  const [r,g,b] = hexToRgb(hex);
  return `rgb(${Math.round(r+(255-r)*t)},${Math.round(g+(255-g)*t)},${Math.round(b+(255-b)*t)})`;
}
function darken(hex: string, t: number): string {
  const [r,g,b] = hexToRgb(hex);
  return `rgb(${Math.round(r*(1-t))},${Math.round(g*(1-t))},${Math.round(b*(1-t))})`;
}

const MiniTile = React.memo(function MiniTile({
  grid, numberColors, filledCells, cellSize, completed, dimmed,
}: MiniTileProps) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  const cells = useMemo(() => {
    const els: React.ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const num = grid[r][c];
        const x = c * cellSize, y = r * cellSize;
        const key = `${r}_${c}`;
        if (num === 0) {
          els.push(<Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill="#f0f0ee" />);
          continue;
        }
        const color  = numberColors[num] ?? '#aaa';
        const filled = !!filledCells[key];
        if (filled) {
          // 보석 효과: 그라데이션 느낌
          els.push(
            <Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill={color} rx={0.5} />,
            <Rect key={`${key}h`} x={x+0.5} y={y+0.5} width={cellSize*0.4} height={cellSize*0.4}
              fill="rgba(255,255,255,0.4)" rx={0.3} />
          );
        } else if (dimmed) {
          // 미완성: 아주 연하게 원본 색 표시 (흑백+밝게)
          const grayColor = toGray(color);
          const lightColor = lighten(color, 0.7);
          els.push(<Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill={lightColor} opacity={0.55} />);
        } else {
          // 진행 중: 빈 셀 (연회색)
          els.push(<Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill="#e8e8e8" />);
        }
      }
    }
    return els;
  }, [grid, numberColors, filledCells, cellSize, dimmed]);

  return (
    <Svg width={cols * cellSize} height={rows * cellSize}>
      {cells}
    </Svg>
  );
});

// ── CanvasMapContent (타일 지도 실제 렌더링) ──────────────────────────
interface ContentProps extends Props {
  canvas: CanvasMeta; // tiles 채워진 상태
}

function CanvasMapContent({ canvas, onBack, onSelectTile, refreshKey = 0 }: ContentProps) {
  const { tileCols, tileRows, tileW, tileH, numberColors, tiles } = canvas;

  // 타일별 진행 상황 로드
  const [tileProgress, setTileProgress] = useState<Record<number, Record<string, boolean>>>({});
  const [completedSet,  setCompletedSet]  = useState<Set<number>>(new Set());

  const loadProgress = useCallback(async () => {
    const keys   = tiles.map(t => `canvas_${canvas.id}_tile_${t.tileIndex}`);
    const values = await AsyncStorage.multiGet(keys);
    const prog: Record<number, Record<string, boolean>> = {};
    const done = new Set<number>();
    values.forEach(([key, val]) => {
      if (!val) return;
      const idx = parseInt(key.split('_tile_')[1], 10);
      const filled: Record<string, boolean> = JSON.parse(val);
      prog[idx] = filled;
      // 해당 타일의 전체 셀 수 vs 채운 셀 수
      const tile = tiles[idx];
      if (!tile) return;
      const total = tile.grid.reduce((s, row) => s + row.filter(v => v>0).length, 0);
      if (Object.keys(filled).length >= total && total > 0) done.add(idx);
    });
    setTileProgress(prog);
    setCompletedSet(done);
  }, [canvas.id, tiles]);

  useEffect(() => { loadProgress(); }, [loadProgress, refreshKey]);

  // 전체 진행률 (빈 타일 제외 - all-zeros 타일은 완성 불가이므로 분모에서 제외)
  const completableTiles = useMemo(
    () => tiles.filter(t => t.grid.some(row => row.some(v => v > 0))).length,
    [tiles],
  );
  const completedCount  = completedSet.size;
  const overallProgress = completableTiles > 0 ? completedCount / completableTiles : 0;

  // 지도 셀 크기 계산
  const mapWidth   = width - H_PADDING * 2;
  const cellSize   = mapWidth / (tileCols * tileW);   // 각 픽셀 셀 크기 (아주 작음)
  const tilePixelW = cellSize * tileW;
  const tilePixelH = cellSize * tileH;

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: STATUS_H }]}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
          <MaterialCommunityIcons name="chevron-left" size={22} color="#1E293B" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>{canvas.title}</Text>
          <Text style={styles.headerSub}>{canvas.subtitle}</Text>
        </View>
        <View style={styles.iconBtn} />
      </View>

      {/* 진행률 바 */}
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel}>
          {completedCount} / {completableTiles} 타일 완성
        </Text>
        <Text style={styles.progressPct}>{Math.round(overallProgress * 100)}%</Text>
      </View>
      <View style={styles.progressBarBg}>
        <Animated.View style={[styles.progressBarFill, { width: `${overallProgress * 100}%` as any }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* 전체 캔버스 지도 */}
        <View style={[styles.canvasMap, { width: mapWidth, height: tilePixelH * tileRows }]}>
          {tiles.map(tile => {
            const tr = Math.floor(tile.tileIndex / tileCols);
            const tc = tile.tileIndex % tileCols;
            const left = tc * tilePixelW;
            const top  = tr * tilePixelH;
            const filled   = tileProgress[tile.tileIndex] ?? {};
            const isCompleted = completedSet.has(tile.tileIndex);
            const hasAny = Object.keys(filled).length > 0;
            const dimmed  = !hasAny;  // 한 번도 안 시작한 타일만 흐리게

            return (
              <TouchableOpacity
                key={tile.tileIndex}
                style={[
                  styles.tileWrapper,
                  {
                    position: 'absolute',
                    left, top,
                    width:  tilePixelW,
                    height: tilePixelH,
                    borderColor: isCompleted ? 'rgba(147,51,234,0.5)' : 'rgba(200,200,200,0.3)',
                    borderWidth: isCompleted ? 0.8 : 0.3,
                  },
                ]}
                onPress={() => onSelectTile(tile.tileIndex, canvas)}
                activeOpacity={0.75}
              >
                <MiniTile
                  grid={tile.grid}
                  numberColors={numberColors}
                  filledCells={filled}
                  cellSize={cellSize}
                  completed={isCompleted}
                  dimmed={dimmed}
                />
                {isCompleted && (
                  <View style={styles.completeBadge}>
                    <Text style={styles.completeBadgeText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 완성 시 메시지 */}
        {overallProgress >= 1 && (
          <View style={styles.allDoneBox}>
            <Text style={styles.allDoneText}>🎉 모든 타일 완성!</Text>
            <Text style={styles.allDoneSub}>아름다운 작품이 완성되었어요</Text>
          </View>
        )}

        <Text style={styles.hint}>타일을 탭하면 색칠을 시작할 수 있어요</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── CanvasMapScreen (이미지 처리 wrapper) ─────────────────────────────
export default function CanvasMapScreen({ canvas, onBack, onSelectTile, refreshKey = 0, onReady }: Props) {
  const processorRef = useRef<ImageProcessorRef>(null);
  const [resolvedCanvas, setResolvedCanvas] = useState<CanvasMeta | null>(
    canvas.imageSource ? null : canvas,
  );
  const [processingImage, setProcessingImage] = useState(!!canvas.imageSource);

  const processCanvasImage = useCallback(async () => {
    try {
      const asset = Image.resolveAssetSource(canvas.imageSource);
      const uri = asset.uri;
      let base64: string;
      if (uri.startsWith('file://') || uri.startsWith('/')) {
        base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      } else {
        const tmpPath = FileSystem.cacheDirectory + `asset_${canvas.id}.png`;
        await FileSystem.downloadAsync(uri, tmpPath);
        base64 = await FileSystem.readAsStringAsync(tmpPath, { encoding: FileSystem.EncodingType.Base64 });
      }

      const gridWidth  = canvas.tileCols * canvas.tileW;
      const gridHeight = canvas.tileRows * canvas.tileH;
      const result = await processorRef.current!.processImage(
        `data:image/png;base64,${base64}`, gridWidth, gridHeight, 15,
      );

      const tiles: TileItem[] = [];
      for (let tr = 0; tr < canvas.tileRows; tr++) {
        for (let tc = 0; tc < canvas.tileCols; tc++) {
          const tileIndex = tr * canvas.tileCols + tc;
          const grid: number[][] = [];
          for (let r = 0; r < canvas.tileH; r++) {
            const row: number[] = [];
            for (let c = 0; c < canvas.tileW; c++) {
              row.push(result.grid[tr * canvas.tileH + r]?.[tc * canvas.tileW + c] ?? 0);
            }
            grid.push(row);
          }
          tiles.push({ tileIndex, grid });
        }
      }

      await AsyncStorage.setItem(
        `canvas_tiles_v2_${canvas.id}`,
        JSON.stringify({ tiles, numberColors: result.numberColors }),
      );
      setResolvedCanvas({ ...canvas, tiles, numberColors: result.numberColors });
      setProcessingImage(false);
    } catch (e) {
      console.error('Canvas image processing failed:', e);
      Alert.alert('오류', '이미지 변환에 실패했습니다.');
      onBack();
    }
  }, [canvas, onBack]);

  useEffect(() => {
    if (!canvas.imageSource) return;
    const cacheKey = `canvas_tiles_v2_${canvas.id}`;
    AsyncStorage.getItem(cacheKey).then(cached => {
      if (cached) {
        const { tiles, numberColors } = JSON.parse(cached);
        setResolvedCanvas({ ...canvas, tiles, numberColors });
        setProcessingImage(false);
      } else {
        setTimeout(processCanvasImage, 300);
      }
    });
  }, [canvas.id]);

  useEffect(() => { onReady?.(); }, []);

  if (processingImage || !resolvedCanvas) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f1535', justifyContent: 'center', alignItems: 'center' }}>
        <ImageProcessor ref={processorRef} />
        <ActivityIndicator size="large" color="#9333ea" />
        <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, marginTop: 12 }}>도안 분석 중...</Text>
        <Text style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginTop: 4 }}>처음 한 번만 진행돼요</Text>
      </View>
    );
  }

  return (
    <CanvasMapContent
      canvas={resolvedCanvas}
      onBack={onBack}
      onSelectTile={onSelectTile}
      refreshKey={refreshKey}
    />
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f1535' },

  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  iconBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle:  { color: '#fff', fontSize: 16, fontWeight: '800' },
  headerSub:    { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 1 },

  progressRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: 20, marginBottom: 6,
  },
  progressLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  progressPct:   { color: '#a78bfa', fontSize: 12, fontWeight: '700' },
  progressBarBg: {
    height: 4, backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: 16, borderRadius: 2, marginBottom: 16,
  },
  progressBarFill: {
    height: '100%', backgroundColor: '#9333ea', borderRadius: 2,
  },

  scrollContent: { paddingHorizontal: H_PADDING, paddingBottom: 32 },

  canvasMap: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },

  tileWrapper: {
    overflow: 'hidden',
  },

  completeBadge: {
    position: 'absolute', top: 1, right: 1,
    backgroundColor: 'rgba(147,51,234,0.8)',
    borderRadius: 4, width: 10, height: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  completeBadgeText: { color: '#fff', fontSize: 6, fontWeight: '900' },

  allDoneBox: {
    marginTop: 24, padding: 20, borderRadius: 16,
    backgroundColor: 'rgba(147,51,234,0.2)',
    borderWidth: 1, borderColor: 'rgba(147,51,234,0.4)',
    alignItems: 'center',
  },
  allDoneText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  allDoneSub:  { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },

  hint: {
    color: 'rgba(255,255,255,0.35)', fontSize: 11,
    textAlign: 'center', marginTop: 16,
  },
});
