import React, { useMemo } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  numberColors: Record<number, string>;
  grid: number[][];
  filledCells: Record<string, boolean>;
  selectedNum: number | null;
  onSelect: (num: number) => void;
}

export default function ColorSelector({
  numberColors, grid, filledCells, selectedNum, onSelect,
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

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {nums.map(num => {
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
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  chipSelected: {
    backgroundColor: 'rgba(167,139,250,0.22)',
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
    borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  swatchSelected: {
    borderColor: '#fff',
    borderWidth: 2,
  },
  numText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '600',
  },
  numTextSelected: {
    color: '#fff',
    fontWeight: '800',
  },
  numTextDone: {
    color: 'rgba(255,255,255,0.38)',
  },
  countText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
  },
});
