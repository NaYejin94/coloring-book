import React from 'react';
import { ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PALETTE_COLORS } from '../constants/palette';

interface Props {
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

export default function ColorPalette({ selectedColor, onSelectColor }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* 지우개 */}
      <TouchableOpacity
        style={[
          styles.swatch,
          styles.eraser,
          selectedColor === '#FFFFFF' && styles.selected,
        ]}
        onPress={() => onSelectColor('#FFFFFF')}
      >
        <MaterialCommunityIcons name="eraser" size={20} color="#888" />
      </TouchableOpacity>

      {PALETTE_COLORS.filter(c => c !== '#FFFFFF').map(color => (
        <TouchableOpacity
          key={color}
          style={[
            styles.swatch,
            { backgroundColor: color },
            selectedColor === color && styles.selected,
          ]}
          onPress={() => onSelectColor(color)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginHorizontal: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  selected: {
    borderWidth: 3,
    borderColor: '#ffffff',
    transform: [{ scale: 1.2 }],
  },
  eraser: {
    backgroundColor: '#f0ede8',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
