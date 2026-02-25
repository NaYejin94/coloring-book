import React, { useEffect, useRef, useMemo } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, Dimensions, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PageMeta } from '../types';
import PixelGrid from './PixelGrid';
import { shareArtwork } from '../utils/sharing';

const { width } = Dimensions.get('window');
const PREVIEW_SIZE = width - 120;

interface Props {
  visible: boolean;
  page: PageMeta;
  onClose: () => void;
  onBackToGallery: () => void;
}

const SPARKLE_COLORS = ['#fef08a', '#a78bfa', '#f472b6', '#60a5fa', '#ffffff'];

function Sparkle({ x, y, delay, size, color }: {
  x: number; y: number; delay: number; size: number; color: string;
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 600, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        Animated.delay(400),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${x}%` as any,
        top: `${y}%` as any,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: anim,
        transform: [{
          scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.2] }),
        }],
      }}
    />
  );
}

export default function CompletionModal({ visible, page, onClose, onBackToGallery }: Props) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shareRef = useRef<View>(null);

  const { grid, numberColors } = page;
  const cols = grid[0]?.length ?? 1;
  const cellSize = PREVIEW_SIZE / cols;

  const allFilled = useMemo(() => {
    const filled: Record<string, boolean> = {};
    grid.forEach((row, r) =>
      row.forEach((v, c) => { if (v > 0) filled[`${r}_${c}`] = true; })
    );
    return filled;
  }, [grid]);

  const sparkles = useMemo(() =>
    Array.from({ length: 15 }, (_, i) => ({
      x: 5 + Math.random() * 90,
      y: 5 + Math.random() * 90,
      delay: Math.random() * 1200,
      size: 4 + Math.random() * 8,
      color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
    })),
  []);

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleShare = () => {
    shareArtwork(shareRef, page.title);
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="none">
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        {sparkles.map((s, i) => (
          <Sparkle key={i} {...s} />
        ))}
        <Animated.View style={[
          styles.container,
          { transform: [{ scale: scaleAnim }] },
        ]}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>완성!</Text>
          <Text style={styles.subtitle}>모든 보석을 채웠어요!</Text>

          {/* 공유용 캡처 영역 */}
          <View ref={shareRef} collapsable={false} style={styles.shareCapture}>
            <LinearGradient colors={['#1a1a2e', '#0f3460']} style={styles.shareBg}>
              <Text style={styles.shareTitle}>{'💎 ' + page.title}</Text>
              <View style={styles.artFrame}>
                <View style={styles.artInner} pointerEvents="none">
                  <PixelGrid
                    grid={grid}
                    numberColors={numberColors}
                    filledCells={allFilled}
                    cellSize={cellSize}
                  />
                </View>
              </View>
              <Text style={styles.shareWatermark}>보석 컬러링</Text>
            </LinearGradient>
          </View>

          <Text style={styles.artTitle}>{page.title}</Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
              <MaterialCommunityIcons name="share-variant" size={18} color="#fbbf24" />
              <Text style={styles.shareBtnText}>공유</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.galleryBtn} onPress={onBackToGallery}>
              <MaterialCommunityIcons name="view-grid" size={18} color="#a78bfa" />
              <Text style={styles.galleryBtnText}>갤러리</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>계속 보기</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: '#1e1b4b',
    borderRadius: 28,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.4)',
  },
  emoji: {
    fontSize: 48,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 16,
  },
  shareCapture: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  shareBg: {
    padding: 12,
    alignItems: 'center',
  },
  shareTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  shareWatermark: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    marginTop: 8,
  },
  artFrame: {
    borderWidth: 2,
    borderColor: '#c4a66a',
    borderRadius: 6,
    padding: 4,
    backgroundColor: '#8b7355',
  },
  artInner: {
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#f0ede8',
    padding: 4,
  },
  artTitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(251,191,36,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.3)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  shareBtnText: {
    color: '#fbbf24',
    fontSize: 14,
    fontWeight: '600',
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(167,139,250,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  galleryBtnText: {
    color: '#a78bfa',
    fontSize: 14,
    fontWeight: '600',
  },
  closeBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
