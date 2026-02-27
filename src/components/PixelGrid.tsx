import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';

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
}

interface BaseProps {
  grid: number[][];
  numberColors: Record<number, string>;
  cellSize: number;
  selectedNum?: number | null;
  hintNum?: number | null;
  displayMode?: 'normal' | 'grayscale';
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
  grid, numberColors, cellSize, selectedNum, hintNum, displayMode = 'normal',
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
          const bgFill    = isHint ? '#fff8c5'         : isSelected ? lighten(color, 0.72) : '#ebebeb';
          const border    = isHint ? '#f59e0b'         : isSelected ? color               : '#d0d0d0';
          const textColor = isHint ? '#92400e'         : isSelected ? darken(color, 0.15) : '#b0b0b0';
          const bw        = isHint ? 1.5               : isSelected ? 1                   : 0.5;

          elements.push(
            <Rect
              key={key} x={x} y={y} width={cellSize} height={cellSize}
              fill={bgFill} stroke={border} strokeWidth={bw}
            />,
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
  }, [grid, numberColors, cellSize, selectedNum, hintNum, rows, cols, fontSize, displayMode]);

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
  const shine = cellSize * 0.28;

  const gradients = useMemo(() => (
    Object.entries(numberColors).map(([num, color]) => (
      <LinearGradient key={`g${num}`} id={`g${num}`} x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%"   stopColor={lighten(color, 0.55)} stopOpacity="1" />
        <Stop offset="45%"  stopColor={color}                stopOpacity="1" />
        <Stop offset="100%" stopColor={darken(color, 0.35)}  stopOpacity="1" />
      </LinearGradient>
    ))
  ), [numberColors]);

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
      const x = c * cellSize;
      const y = r * cellSize;

      elements.push(
        // BaseLayer의 숫자/배경을 완전히 덮는 불투명 배경
        <Rect key={`${key}bg`} x={x} y={y} width={cellSize} height={cellSize} fill="#f5f5f0" />,
        // 보석 그라데이션
        <Rect key={key} x={x + 0.5} y={y + 0.5} width={cellSize - 1} height={cellSize - 1} fill={`url(#g${num})`} rx={1.5} />,
        // 광택 하이라이트
        <Rect key={`${key}s`} x={x + 2} y={y + 2} width={shine} height={shine} fill="rgba(255,255,255,0.55)" rx={1} />
      );
    }
    return elements;
  }, [filledCells, grid, cellSize, rows, cols, shine]);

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
  grid, numberColors, filledCells, cellSize, selectedNum, hintNum, displayMode = 'normal',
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
