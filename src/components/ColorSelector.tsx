import React, { useMemo } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  numberColors: Record<number, string>;
  grid: number[][];
  filledCells: Record<string, boolean>;
  selectedNum: number | null;
  onSelect: (num: number) => void;
  activeNums?: Set<number>;
}

export default function ColorSelector({
  numberColors, grid, filledCells, selectedNum, onSelect, activeNums,
}: Props) {
  const nums = Object.keys(numberColors).map(Number).sort((a, b) => a - b);

  // 번호별 칸 수 집계
  const counts = useMemo(() => {
    const c: Record<number, { total: number; filled: number }> = {};
    for (const n of nums) c[n] = { total: 0, filled: 0 };
    grid.forEach((row, r) =>
      row.forEach((num, col) => {
        if (num > 0) {
          c[num].total++;
          if (filledCells[`${r}_${col}`]) c[num].filled++;
        }
      })
    );
    return c;
  }, [grid, filledCells, nums]);

  // activeNums 중 미완성인 것만 표시 (완성된 색은 팔레트에서 즉시 제거)
  const displayNums = useMemo(() => {
    const base = activeNums ? nums.filter(n => activeNums.has(n)) : nums;
    return base.filter(n => {
      const { total, filled } = counts[n] ?? { total: 0, filled: 0 };
      return !(total > 0 && filled >= total);
    });
  }, [nums, counts, activeNums]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {displayNums.map(num => {
        const color = numberColors[num];
        const { total, filled } = counts[num] ?? { total: 0, filled: 0 };
        const done     = total > 0 && filled >= total;
        const selected = selectedNum === num;

        return (
          <TouchableOpacity
            key={num}
            style={[
              styles.chip,
              selected && styles.chipSelected,
              done     && styles.chipDone,
            ]}
            onPress={() => onSelect(num)}
            activeOpacity={0.7}
          >
            <View style={[styles.swatch, { backgroundColor: color }, selected && styles.swatchSelected]}>
              {done && <MaterialCommunityIcons name="check" size={11} color="#fff" />}
            </View>
            <Text style={[
              styles.numText,
              selected && styles.numTextSelected,
              done     && styles.numTextDone,
            ]}>
              {num}
            </Text>
            {!done && (
              <Text style={styles.countText}>{filled}/{total}</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  chipSelected: {
    backgroundColor: '#EDE9FE',
    borderColor: '#a78bfa',
  },
  chipDone: {
    opacity: 0.38,
  },
  swatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  swatchSelected: {
    borderColor: '#7c3aed',
    borderWidth: 2,
  },
  numText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
  },
  numTextSelected: {
    color: '#7c3aed',
    fontWeight: '800',
  },
  numTextDone: {
    color: '#94A3B8',
  },
  countText: {
    color: '#94A3B8',
    fontSize: 10,
  },
});
