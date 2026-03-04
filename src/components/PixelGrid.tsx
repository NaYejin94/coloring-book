import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, Defs, LinearGradient, RadialGradient, Stop, Path, Polygon } from 'react-native-svg';

// ── 색상 헬퍼 ──────────────────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}
function toHex(r: number, g: number, b: number): string {
  return '#' +
    r.toString(16).padStart(2, '0') +
    g.toString(16).padStart(2, '0') +
    b.toString(16).padStart(2, '0');
}
function lighten(hex: string, t: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.round(r + (255 - r) * t)},${Math.round(g + (255 - g) * t)},${Math.round(b + (255 - b) * t)})`;
}
function darken(hex: string, t: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${Math.round(r * (1 - t))},${Math.round(g * (1 - t))},${Math.round(b * (1 - t))})`;
}
function desaturate(hex: string, amount = 0.8): string {
  const [r, g, b] = hexToRgb(hex);
  const gray = 0.299 * r + 0.587 * g + 0.114 * b;
  return toHex(
    Math.round(r + (gray - r) * amount),
    Math.round(g + (gray - g) * amount),
    Math.round(b + (gray - b) * amount),
  );
}

// ── Props ──────────────────────────────────────────────────────────────────
interface Props {
  grid: number[][];
  numberColors: Record<number, string>;
  filledCells: Record<string, boolean>;
  cellSize: number;
  selectedNum?: number | null;
  hintNum?: number | null;
  displayMode?: 'normal' | 'grayscale';
  activeNums?: Set<number>;
}

interface BaseProps {
  grid: number[][];
  numberColors: Record<number, string>;
  cellSize: number;
  selectedNum?: number | null;
  hintNum?: number | null;
  displayMode?: 'normal' | 'grayscale';
  activeNums?: Set<number>;
}

interface GemsProps {
  grid: number[][];
  numberColors: Record<number, string>;
  filledCells: Record<string, boolean>;
  cellSize: number;
}

// ── BaseLayer ──────────────────────────────────────────────────────────────
// 빈 셀 + 숫자를 렌더. filledCells를 prop으로 받지 않아서
// 셀을 칠할 때 리렌더되지 않음 (selectedNum/hintNum 변경 시에만 리렌더)
const PixelGridBase = React.memo(function PixelGridBase({
  grid, numberColors, cellSize, selectedNum, hintNum, displayMode = 'normal', activeNums,
}: BaseProps) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const fontSize = Math.max(5, cellSize * 0.42);

  const cells = useMemo(() => {
    const elements: React.ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const num = grid[r][c];
        const x = c * cellSize;
        const y = r * cellSize;
        const key = `${r}_${c}`;

        if (num === 0) {
          elements.push(
            <Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill="#f5f5f0" />
          );
        } else if (displayMode === 'grayscale') {
          const color = numberColors[num] ?? '#aaa';
          const grayFill = lighten(desaturate(color, 0.85), 0.3);
          elements.push(
            <Rect
              key={key} x={x} y={y} width={cellSize} height={cellSize}
              fill={grayFill} stroke="rgba(200,200,200,0.3)" strokeWidth={0.3}
            />
          );
        } else {
          const color = numberColors[num] ?? '#aaa';
          const isHint     = hintNum === num;
          const isSelected = num > 0 && selectedNum === num;
          const isInactive = activeNums != null && !activeNums.has(num);
          const bgFill = isInactive ? '#e5e5e5'
            : isHint ? '#fff8c5'
            : isSelected ? lighten(color, 0.72)
            : '#ebebeb';
          const border    = isInactive ? '#ccc'      : isHint ? '#f59e0b'         : isSelected ? color               : '#d0d0d0';
          const textColor = isInactive ? '#c0c0c0'   : isHint ? '#92400e'         : isSelected ? darken(color, 0.15) : '#909090';
          const bw        = isHint ? 1.5               : isSelected ? 1                   : 0.5;

          // 다이아몬드(♦) 모양 꼭짓점
          const cx  = x + cellSize / 2;
          const cy  = y + cellSize / 2;
          const pad = 0.8;
          const pts = `${cx},${y+pad} ${x+cellSize-pad},${cy} ${cx},${y+cellSize-pad} ${x+pad},${cy}`;

          elements.push(
            // 셀 배경 (다이아몬드 외부 채우기)
            <Rect key={`${key}bg`} x={x} y={y} width={cellSize} height={cellSize} fill="#f5f5f0" />,
            // 다이아몬드 외곽선 + 내부 색
            <Polygon key={key} points={pts} fill={bgFill} stroke={border} strokeWidth={bw} />,
            <SvgText
              key={`${key}t`}
              x={x + cellSize / 2} y={y + cellSize / 2 + 0.5}
              textAnchor="middle" alignmentBaseline="central"
              fontSize={fontSize} fill={textColor}
              fontWeight={isHint || isSelected ? 'bold' : 'normal'}
            >{num}</SvgText>
          );
        }
      }
    }
    return elements;
  }, [grid, numberColors, cellSize, selectedNum, hintNum, rows, cols, fontSize, displayMode, activeNums]);

  return (
    <Svg
      width={cols * cellSize}
      height={rows * cellSize}
      style={StyleSheet.absoluteFill}
    >
      {cells}
    </Svg>
  );
});

// ── GemsLayer ──────────────────────────────────────────────────────────────
// 채워진 셀만 렌더. filledCells가 바뀌면 리렌더되지만
// 오직 채워진 셀만 순회 → 초반엔 거의 0개, 후반엔 전체 셀 수
const PixelGridGems = React.memo(function PixelGridGems({
  grid, numberColors, filledCells, cellSize,
}: GemsProps) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const cs = cellSize;

  const gradients = useMemo(() => {
    const defs: React.ReactNode[] = [
      // 모든 보석이 공유하는 반사광 그라데이션 (objectBoundingBox 기준 → 각 셀에 맞게 자동 적용)
      <RadialGradient key="rspec" id="rspec" cx="0.22" cy="0.22" r="0.62" fx="0.18" fy="0.18">
        <Stop offset="0%"   stopColor="#ffffff" stopOpacity="0.90" />
        <Stop offset="38%"  stopColor="#ffffff" stopOpacity="0.38" />
        <Stop offset="100%" stopColor="#ffffff" stopOpacity="0"    />
      </RadialGradient>,
    ];
    Object.entries(numberColors).forEach(([num, color]) => {
      defs.push(
        // 5단 대각선 그라데이션: 좌상단 극강 밝음 → 우하단 극강 어두움 (3D 깊이감)
        <LinearGradient key={`g${num}`} id={`g${num}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%"   stopColor={lighten(color, 0.88)} stopOpacity="1" />
          <Stop offset="20%"  stopColor={lighten(color, 0.52)} stopOpacity="1" />
          <Stop offset="50%"  stopColor={color}                stopOpacity="1" />
          <Stop offset="80%"  stopColor={darken(color, 0.32)}  stopOpacity="1" />
          <Stop offset="100%" stopColor={darken(color, 0.58)}  stopOpacity="1" />
        </LinearGradient>
      );
    });
    return defs;
  }, [numberColors]);

  const gems = useMemo(() => {
    const elements: React.ReactNode[] = [];
    const keys = Object.keys(filledCells);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const sep = key.indexOf('_');
      const r = parseInt(key.slice(0, sep), 10);
      const c = parseInt(key.slice(sep + 1), 10);
      if (r < 0 || r >= rows || c < 0 || c >= cols) continue;
      const num = grid[r][c];
      if (!num) continue;
      const x = c * cs;
      const y = r * cs;

      // 다이아몬드(♦) 꼭짓점
      const cx  = x + cs / 2;
      const cy  = y + cs / 2;
      const p   = 0.8;
      const pts = `${cx},${y+p} ${x+cs-p},${cy} ${cx},${y+cs-p} ${x+p},${cy}`;
      const bv  = p + 1.8; // 베벨 인셋 (꼭짓점에서 안으로)

      elements.push(
        // 1. 흰 배경 (다이아몬드 외부 채우기)
        <Rect key={`${key}bg`} x={x} y={y} width={cs} height={cs} fill="#f5f5f0" />,

        // 2. 그림자 (살짝 아래+오른쪽으로 오프셋)
        <Polygon key={`${key}sh`}
          points={`${cx},${y+p+0.9} ${x+cs-p+0.9},${cy+0.9} ${cx},${y+cs-p+0.9} ${x+p+0.9},${cy+0.9}`}
          fill="rgba(0,0,0,0.13)" />,

        // 3. 보석 메인 — 5단 대각 그라데이션
        <Polygon key={key} points={pts} fill={`url(#g${num})`} />,

        // 4. 좌상단 베벨 (밝음 — 상단꼭짓점→좌측꼭짓점)
        <Path key={`${key}bl`}
          d={`M ${cx} ${y+bv} L ${x+bv} ${cy}`}
          stroke="rgba(255,255,255,0.72)" strokeWidth={cs * 0.11}
          fill="none" strokeLinecap="round" />,

        // 5. 우하단 베벨 (어둠 — 우측꼭짓점→하단꼭짓점)
        <Path key={`${key}br`}
          d={`M ${x+cs-bv} ${cy} L ${cx} ${y+cs-bv}`}
          stroke="rgba(0,0,0,0.22)" strokeWidth={cs * 0.08}
          fill="none" strokeLinecap="round" />,

        // 6. 반사광 오버레이
        <Polygon key={`${key}spec`} points={pts} fill="url(#rspec)" />,

        // 7. 스파클 도트 (우상 방향)
        <Rect key={`${key}sp`}
          x={x + cs * 0.60} y={y + cs * 0.10}
          width={cs * 0.12} height={cs * 0.12}
          rx={cs * 0.06}
          fill="rgba(255,255,255,0.88)" />
      );
    }
    return elements;
  }, [filledCells, grid, cs, rows, cols]); // gradients는 Defs에 선언되므로 deps 불필요

  // 채워진 셀이 없으면 SVG 자체를 마운트하지 않음
  if (gems.length === 0) return null;

  return (
    <Svg
      width={cols * cellSize}
      height={rows * cellSize}
      style={StyleSheet.absoluteFill}
    >
      <Defs>{gradients}</Defs>
      {gems}
    </Svg>
  );
});

// ── 메인 PixelGrid ─────────────────────────────────────────────────────────
// BaseLayer + GemsLayer 스택
// filledCells 변경 시 GemsLayer만 리렌더됨
export default function PixelGrid({
  grid, numberColors, filledCells, cellSize, selectedNum, hintNum, displayMode = 'normal', activeNums,
}: Props) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  return (
    <View style={{ width: cols * cellSize, height: rows * cellSize }}>
      <PixelGridBase
        grid={grid}
        numberColors={numberColors}
        cellSize={cellSize}
        selectedNum={selectedNum}
        hintNum={hintNum}
        displayMode={displayMode}
        activeNums={activeNums}
      />
      <PixelGridGems
        grid={grid}
        numberColors={numberColors}
        filledCells={filledCells}
        cellSize={cellSize}
      />
    </View>
  );
}
