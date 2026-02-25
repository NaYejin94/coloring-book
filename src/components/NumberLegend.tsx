import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  numberColors: Record<number, string>;
  regionNumbers: Record<string, number>;
  filledColors: Record<string, string>;
}

export default function NumberLegend({ numberColors, regionNumbers, filledColors }: Props) {
  const nums = Object.keys(numberColors).map(Number).sort((a, b) => a - b);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {nums.map(num => {
        const color = numberColors[num];
        let total = 0;
        let filled = 0;
        Object.entries(regionNumbers).forEach(([id, n]) => {
          if (n === num) {
            total++;
            if (filledColors[id]) filled++;
          }
        });
        const done = total > 0 && filled >= total;

        return (
          <View key={num} style={[styles.chip, done && styles.chipDone]}>
            <View style={[styles.swatch, { backgroundColor: color }]}>
              {done && <MaterialCommunityIcons name="check" size={11} color="#fff" />}
            </View>
            <Text style={[styles.numText, done && styles.numTextDone]}>{num}</Text>
          </View>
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
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  chipDone: {
    opacity: 0.45,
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
  numText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  numTextDone: {
    color: 'rgba(255,255,255,0.4)',
  },
});
