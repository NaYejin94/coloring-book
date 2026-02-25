import React, { useMemo } from 'react';
import Svg, { Rect, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';

interface Props {
  grid: number[][];
  numberColors: Record<number, string>;
  filledCells: Record<string, boolean>;
  cellSize: number;
  selectedNum?: number | null;
  hintNum?: number | null;
  displayMode?: 'normal' | 'grayscale';
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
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
  const nr = Math.round(r + (gray - r) * amount);
  const ng = Math.round(g + (gray - g) * amount);
  const nb = Math.round(b + (gray - b) * amount);
  return `rgb(${nr},${ng},${nb})`;
}

export default function PixelGrid({
  grid, numberColors, filledCells, cellSize, selectedNum, hintNum, displayMode = 'normal',
}: Props) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const fontSize = Math.max(5, cellSize * 0.42);
  const shine = cellSize * 0.28;

  // SVG 그라데이션 정의 (색상 번호당 1개)
  const gradients = useMemo(() => (
    Object.entries(numberColors).map(([num, color]) => (
      <LinearGradient key={`g${num}`} id={`g${num}`} x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%"   stopColor={lighten(color, 0.55)} stopOpacity="1" />
        <Stop offset="45%"  stopColor={color}                stopOpacity="1" />
        <Stop offset="100%" stopColor={darken(color, 0.35)}  stopOpacity="1" />
      </LinearGradient>
    ))
  ), [numberColors]);

  // 셀 렌더링
  const cells = useMemo(() => {
    const elements: React.ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const num = grid[r][c];
        const x = c * cellSize;
        const y = r * cellSize;
        const key = `${r}_${c}`;
        const isFilled = !!filledCells[key];
        const isSelected = num > 0 && selectedNum === num;

        if (num === 0) {
          // 배경 셀 (흰색)
          elements.push(
            <Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill="#f5f5f0" />
          );
        } else if (isFilled) {
          // 보석 셀 — 그라데이션 + 광택 하이라이트
          elements.push(
            <Rect
              key={key}
              x={x + 0.5} y={y + 0.5}
              width={cellSize - 1} height={cellSize - 1}
              fill={`url(#g${num})`}
              rx={1.5}
            />,
            // 좌상단 광택 점
            <Rect
              key={`${key}s`}
              x={x + 2} y={y + 2}
              width={shine} height={shine}
              fill="rgba(255,255,255,0.55)"
              rx={1}
            />
          );
        } else if (displayMode === 'grayscale') {
          // 그레이스케일 모드 — 미시작 도안 썸네일용
          const color = numberColors[num] ?? '#aaa';
          const grayFill = lighten(desaturate(color, 0.85), 0.3);
          elements.push(
            <Rect
              key={key}
              x={x} y={y}
              width={cellSize} height={cellSize}
              fill={grayFill}
              stroke="rgba(200,200,200,0.3)"
              strokeWidth={0.3}
            />
          );
        } else {
          // 빈 셀 — 선택된 색상이면 색조 배경, 힌트 모드면 황금 강조
          const color = numberColors[num] ?? '#aaa';
          const isHint = hintNum === num;
          const bgFill    = isHint    ? '#fff8c5'          : isSelected ? lighten(color, 0.72) : '#ebebeb';
          const border    = isHint    ? '#f59e0b'          : isSelected ? color               : '#d0d0d0';
          const textColor = isHint    ? '#92400e'          : isSelected ? darken(color, 0.15) : '#b0b0b0';
          const bw        = isHint    ? 1.5                : isSelected ? 1 : 0.5;

          elements.push(
            <Rect
              key={key}
              x={x} y={y}
              width={cellSize} height={cellSize}
              fill={bgFill}
              stroke={border}
              strokeWidth={bw}
            />,
            <SvgText
              key={`${key}t`}
              x={x + cellSize / 2}
              y={y + cellSize / 2 + 0.5}
              textAnchor="middle"
              alignmentBaseline="central"
              fontSize={fontSize}
              fill={textColor}
              fontWeight={isHint || isSelected ? 'bold' : 'normal'}
            >
              {num}
            </SvgText>
          );
        }
      }
    }
    return elements;
  }, [grid, filledCells, cellSize, selectedNum, hintNum, numberColors, rows, cols, fontSize, shine, displayMode]);

  return (
    <Svg width={cols * cellSize} height={rows * cellSize}>
      <Defs>{gradients}</Defs>
      {cells}
    </Svg>
  );
}
