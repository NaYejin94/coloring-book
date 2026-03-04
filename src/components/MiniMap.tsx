import React, { useMemo } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

interface Props {
  grid: number[][];
  numberColors: Record<number, string>;
  filledCells: Record<string, boolean>;
  activeNums?: Set<number>;
  onPress: () => void;
}

const MAX_SIZE = 70;

export default React.memo(function MiniMap({ grid, numberColors, filledCells, activeNums, onPress }: Props) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 1;
  const cellSize = Math.min(MAX_SIZE / cols, MAX_SIZE / rows);
  const svgW = cellSize * cols;
  const svgH = cellSize * rows;

  const cells = useMemo(() => {
    const elements: React.ReactNode[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const num = grid[r][c];
        const key = `${r}_${c}`;
        const x = c * cellSize;
        const y = r * cellSize;

        let fill: string;
        if (num === 0) {
          fill = '#f0f0ec';
        } else if (filledCells[key]) {
          fill = numberColors[num] ?? '#aaa';
        } else if (activeNums != null && !activeNums.has(num)) {
          fill = '#e8e8e8';
        } else {
          fill = '#ddd';
        }

        elements.push(
          <Rect key={key} x={x} y={y} width={cellSize} height={cellSize} fill={fill} />
        );
      }
    }
    return elements;
  }, [grid, numberColors, filledCells, activeNums, rows, cols, cellSize]);

  return (
    <TouchableOpacity onPress={onPress} style={styles.container} activeOpacity={0.8}>
      <Svg width={svgW} height={svgH}>
        {cells}
      </Svg>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(255,255,255,0.88)',
    borderRadius: 10,
    padding: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
});
