import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Text as SvgText, Defs, LinearGradient, RadialGradient, Stop, Path, Polygon, Circle, Ellipse } from 'react-native-svg';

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
  cellStyle?: 'gem' | 'mosaic';
}

interface BaseProps {
  grid: number[][];
  numberColors: Record<number, string>;
  cellSize: number;
  selectedNum?: number | null;
  hintNum?: number | null;
  displayMode?: 'normal' | 'grayscale';
  activeNums?: Set<number>;
  cellStyle?: 'gem' | 'mosaic';
}

interface GemsProps {
  grid: number[][];
  numberColors: Record<number, string>;
  filledCells: Record<string, boolean>;
  cellSize: number;
  cellStyle?: 'gem' | 'mosaic';
}

// ── BaseLayer ──────────────────────────────────────────────────────────────
const PixelGridBase = React.memo(function PixelGridBase({
  grid, numberColors, cellSize, selectedNum, hintNum, displayMode = 'normal', activeNums, cellStyle = 'mosaic',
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
        } else if (cellStyle === 'mosaic') {
          // ── 모자이크: 빈 셀 = 숫자 있는 사각형 ──
          const color = numberColors[num] ?? '#aaa';
          const isHint     = hintNum === num;
          const isSelected = selectedNum === num;
          const isInactive = activeNums != null && !activeNums.has(num);
          const bgFill  = isInactive ? '#e5e5e5' : isHint ? '#fff8c5' : isSelected ? lighten(color, 0.72) : '#eeeeee';
          const border  = isInactive ? '#ccc' : isHint ? '#f59e0b' : isSelected ? color : '#cccccc';
          const textColor = isInactive ? '#c0c0c0' : isHint ? '#92400e' : isSelected ? darken(color, 0.2) : '#aaaaaa';
          const bw = isHint ? 1.2 : isSelected ? 1 : 0.4;
          elements.push(
            <Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill={bgFill} stroke={border} strokeWidth={bw} />,
            <SvgText
              key={`${key}t`}
              x={x + cellSize / 2} y={y + cellSize / 2 + 0.5}
              textAnchor="middle" alignmentBaseline="central"
              fontSize={fontSize} fill={textColor}
              fontWeight={isHint || isSelected ? 'bold' : 'normal'}
            >{num}</SvgText>
          );
        } else {
          // ── 젬: 빈 셀 = 다이아몬드 ──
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

          const cx  = x + cellSize / 2;
          const cy  = y + cellSize / 2;
          const pad = 0.8;
          const pts = `${cx},${y+pad} ${x+cellSize-pad},${cy} ${cx},${y+cellSize-pad} ${x+pad},${cy}`;

          elements.push(
            <Rect key={`${key}bg`} x={x} y={y} width={cellSize} height={cellSize} fill="#f5f5f0" />,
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
  }, [grid, numberColors, cellSize, selectedNum, hintNum, rows, cols, fontSize, displayMode, activeNums, cellStyle]);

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
const PixelGridGems = React.memo(function PixelGridGems({
  grid, numberColors, filledCells, cellSize, cellStyle = 'mosaic',
}: GemsProps) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const cs = cellSize;

  // 라인스톤/젬 그라데이션 (모자이크=원형 라인스톤, 젬=다이아몬드)
  const gradients = useMemo(() => {
    const defs: React.ReactNode[] = [
      <RadialGradient key="rspec" id="rspec" cx="0.22" cy="0.22" r="0.62" fx="0.18" fy="0.18">
        <Stop offset="0%"   stopColor="#ffffff" stopOpacity="0.88" />
        <Stop offset="40%"  stopColor="#ffffff" stopOpacity="0.32" />
        <Stop offset="100%" stopColor="#ffffff" stopOpacity="0"    />
      </RadialGradient>,
    ];
    Object.entries(numberColors).forEach(([num, color]) => {
      if (cellStyle === 'mosaic') {
        // 라인스톤 방사형 그라데이션 (납작한 둥근 보석)
        defs.push(
          <RadialGradient key={`g${num}`} id={`g${num}`} cx="0.38" cy="0.32" r="0.75" fx="0.38" fy="0.32">
            <Stop offset="0%"   stopColor={lighten(color, 0.52)} stopOpacity="1" />
            <Stop offset="48%"  stopColor={color}                stopOpacity="1" />
            <Stop offset="100%" stopColor={darken(color, 0.38)}  stopOpacity="1" />
          </RadialGradient>
        );
      } else {
        defs.push(
          <LinearGradient key={`g${num}`} id={`g${num}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%"   stopColor={lighten(color, 0.88)} stopOpacity="1" />
            <Stop offset="20%"  stopColor={lighten(color, 0.52)} stopOpacity="1" />
            <Stop offset="50%"  stopColor={color}                stopOpacity="1" />
            <Stop offset="80%"  stopColor={darken(color, 0.32)}  stopOpacity="1" />
            <Stop offset="100%" stopColor={darken(color, 0.58)}  stopOpacity="1" />
          </LinearGradient>
        );
      }
    });
    return defs;
  }, [numberColors, cellStyle]);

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
      const color = numberColors[num];

      if (cellStyle === 'mosaic') {
        // ── 라인스톤: 10각형 컷 보석 ──
        const cx2 = x + cs / 2;
        const cy2 = y + cs / 2;
        const outerR = cs * 0.44;
        const SIDES = 10;
        // 꼭짓점 계산 (위쪽 꼭짓점부터)
        const verts = Array.from({ length: SIDES }, (_, si) => {
          const a = -Math.PI / 2 + (si / SIDES) * 2 * Math.PI;
          return [cx2 + outerR * Math.cos(a), cy2 + outerR * Math.sin(a)] as [number, number];
        });
        const outerPts    = verts.map(([vx, vy]) => `${vx},${vy}`).join(' ');
        const shadowPts   = verts.map(([vx, vy]) => `${vx + 0.4},${vy + 0.65}`).join(' ');
        // 패싯 라인: 중심 → 각 꼭짓점, 좌상단은 밝게 / 우하단은 어둡게
        const facetLines = verts.map(([vx, vy], si) => {
          const midA = -Math.PI / 2 + ((si + 0.5) / SIDES) * 2 * Math.PI;
          const isTopLeft = Math.cos(midA) < 0 || Math.sin(midA) < -0.2;
          return (
            <Path key={`${key}f${si}`}
              d={`M ${cx2} ${cy2} L ${vx} ${vy}`}
              stroke={isTopLeft ? 'rgba(255,255,255,0.48)' : 'rgba(0,0,0,0.16)'}
              strokeWidth={0.38}
              fill="none"
            />
          );
        });
        elements.push(
          <Polygon key={`${key}sh`} points={shadowPts} fill="rgba(0,0,0,0.17)" />,
          <Polygon key={key}        points={outerPts}  fill={`url(#g${num})`} />,
          ...facetLines,
          <Polygon key={`${key}spec`} points={outerPts} fill="url(#rspec)" />,
          <Ellipse key={`${key}hl`}
            cx={cx2 - outerR * 0.26} cy={cy2 - outerR * 0.28}
            rx={outerR * 0.30} ry={outerR * 0.18}
            fill="rgba(255,255,255,0.62)" />,
          <Circle key={`${key}dot`}
            cx={cx2 - outerR * 0.10} cy={cy2 - outerR * 0.36}
            r={outerR * 0.09}
            fill="rgba(255,255,255,0.94)" />,
        );
      } else {
        // ── 젬: 3D 보석 효과 ──
        const cx  = x + cs / 2;
        const cy  = y + cs / 2;
        const p   = 0.8;
        const pts = `${cx},${y+p} ${x+cs-p},${cy} ${cx},${y+cs-p} ${x+p},${cy}`;
        const bv  = p + 1.8;

        elements.push(
          <Rect key={`${key}bg`} x={x} y={y} width={cs} height={cs} fill="#f5f5f0" />,
          <Polygon key={`${key}sh`}
            points={`${cx},${y+p+0.9} ${x+cs-p+0.9},${cy+0.9} ${cx},${y+cs-p+0.9} ${x+p+0.9},${cy+0.9}`}
            fill="rgba(0,0,0,0.13)" />,
          <Polygon key={key} points={pts} fill={`url(#g${num})`} />,
          <Path key={`${key}bl`}
            d={`M ${cx} ${y+bv} L ${x+bv} ${cy}`}
            stroke="rgba(255,255,255,0.72)" strokeWidth={cs * 0.11}
            fill="none" strokeLinecap="round" />,
          <Path key={`${key}br`}
            d={`M ${x+cs-bv} ${cy} L ${cx} ${y+cs-bv}`}
            stroke="rgba(0,0,0,0.22)" strokeWidth={cs * 0.08}
            fill="none" strokeLinecap="round" />,
          <Polygon key={`${key}spec`} points={pts} fill="url(#rspec)" />,
          <Rect key={`${key}sp`}
            x={x + cs * 0.60} y={y + cs * 0.10}
            width={cs * 0.12} height={cs * 0.12}
            rx={cs * 0.06}
            fill="rgba(255,255,255,0.88)" />
        );
      }
    }
    return elements;
  }, [filledCells, grid, cs, rows, cols, numberColors, cellStyle]);

  if (gems.length === 0) return null;

  return (
    <Svg
      width={cols * cellSize}
      height={rows * cellSize}
      style={StyleSheet.absoluteFill}
    >
      {gradients.length > 0 && <Defs>{gradients}</Defs>}
      {gems}
    </Svg>
  );
});

// ── 메인 PixelGrid ─────────────────────────────────────────────────────────
export default function PixelGrid({
  grid, numberColors, filledCells, cellSize, selectedNum, hintNum, displayMode = 'normal', activeNums, cellStyle = 'mosaic',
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
        cellStyle={cellStyle}
      />
      <PixelGridGems
        grid={grid}
        numberColors={numberColors}
        filledCells={filledCells}
        cellSize={cellSize}
        cellStyle={cellStyle}
      />
    </View>
  );
}
