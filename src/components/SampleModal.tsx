import React, { useMemo } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PageMeta } from '../types';
import PixelGrid from './PixelGrid';

const { width } = Dimensions.get('window');
const PREVIEW_SIZE = width - 96;

interface Props {
  visible: boolean;
  page: PageMeta;
  onClose: () => void;
}

export default function SampleModal({ visible, page, onClose }: Props) {

  const { grid, numberColors } = page;
  const cols     = grid[0]?.length ?? 1;
  const cellSize = PREVIEW_SIZE / cols;

  // 전체 채운 상태 (완성 미리보기)
  const allFilled = useMemo(() => {
    const filled: Record<string, boolean> = {};
    grid.forEach((row, r) =>
      row.forEach((v, c) => { if (v > 0) filled[`${r}_${c}`] = true; })
    );
    return filled;
  }, [grid]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>✨ 완성 예시</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialCommunityIcons name="close" size={22} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>
            {page.title} 완성본이에요. 참고해서 채워보세요!
          </Text>
          <View style={styles.previewContainer} pointerEvents="none">
            <PixelGrid
              grid={grid}
              numberColors={numberColors}
              filledCells={allFilled}
              cellSize={cellSize}
              cellStyle="mosaic"
            />
          </View>
          <TouchableOpacity style={styles.startBtn} onPress={onClose}>
            <Text style={styles.startBtnText}>{page.imageSource ? '채우러 가기' : '보석 채우러 가기'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: '#1e1b4b',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title:    { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  closeBtn: { padding: 4 },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  previewContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f0ede8',
  },
  startBtn: {
    marginTop: 16,
    backgroundColor: '#7c3aed',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  startBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
