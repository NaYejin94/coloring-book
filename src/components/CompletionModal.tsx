import React, { useEffect, useRef, useMemo, useState, useCallback } from 'react';
import {
  Modal, View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Dimensions, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PageMeta } from '../types';
import PixelGrid from './PixelGrid';
import { shareArtwork } from '../utils/sharing';

const { width, height } = Dimensions.get('window');
const PREVIEW_SIZE = width - 120;

type RoulettePhase = 'idle' | 'spinning' | 'result';

const MULTIPLIERS = [2, 3, 4, 5];

interface Props {
  visible: boolean;
  page: PageMeta;
  earnedCash: number;
  totalCash: number;
  onWatchAd: (onRewarded: () => void) => void;
  onBonusEarned: (bonus: number) => void;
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

export default function CompletionModal({ visible, page, earnedCash, totalCash, onWatchAd, onBonusEarned, onClose, onBackToGallery }: Props) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shareRef = useRef<View>(null);

  // 룰렛 상태
  const [roulettePhase, setRoulettePhase] = useState<RoulettePhase>('idle');
  const [highlightIdx, setHighlightIdx] = useState<number>(-1);
  const [winnerIdx, setWinnerIdx] = useState<number>(-1);
  const [bonusCash, setBonusCash] = useState(0);
  const spinIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 룰렛 스핀 애니메이션
  const startSpin = useCallback((multiplier: number) => {
    setRoulettePhase('spinning');
    const winnerIndex = MULTIPLIERS.indexOf(multiplier);
    let currentIdx = 0;
    const delays = [80, 80, 100, 100, 150, 180, 250, 350, 500, 700];
    let step = 0;

    const tick = () => {
      setHighlightIdx(currentIdx % MULTIPLIERS.length);
      currentIdx++;
      step++;
      if (step < delays.length) {
        spinIntervalRef.current = setTimeout(tick, delays[step]);
      } else {
        // 마지막엔 당첨 칸에서 멈추기
        const remaining = ((winnerIndex - (currentIdx % MULTIPLIERS.length)) + MULTIPLIERS.length) % MULTIPLIERS.length;
        let extraStep = 0;
        const finishSpin = () => {
          const idx = (currentIdx + extraStep) % MULTIPLIERS.length;
          setHighlightIdx(idx);
          if (idx === winnerIndex) {
            const bonus = earnedCash * multiplier - earnedCash;
            setWinnerIdx(winnerIndex);
            setBonusCash(bonus);
            setRoulettePhase('result');
            onBonusEarned(bonus);
          } else {
            extraStep++;
            spinIntervalRef.current = setTimeout(finishSpin, 150 + extraStep * 80);
          }
        };
        spinIntervalRef.current = setTimeout(finishSpin, 200);
      }
    };
    spinIntervalRef.current = setTimeout(tick, delays[0]);
  }, [earnedCash, onBonusEarned]);

  const handleWatchAd = () => {
    // 당첨 배율 미리 결정 (2x 40%, 3x 35%, 4x 20%, 5x 5%)
    const rand = Math.random() * 100;
    const multiplier = rand < 40 ? 2 : rand < 75 ? 3 : rand < 95 ? 4 : 5;
    onWatchAd(() => startSpin(multiplier));
  };

  useEffect(() => {
    if (!visible) {
      setRoulettePhase('idle');
      setHighlightIdx(-1);
      setWinnerIdx(-1);
      setBonusCash(0);
      if (spinIntervalRef.current) clearTimeout(spinIntervalRef.current);
    }
  }, [visible]);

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
          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={styles.emoji}>🎉</Text>
            <Text style={styles.title}>완성!</Text>
            <Text style={styles.subtitle}>모든 보석을 채웠어요!</Text>

            {/* 캐시 획득 */}
            <View style={styles.cashBox}>
              {earnedCash > 0 ? (
                <Text style={styles.earnedCash}>
                  +{earnedCash + (roulettePhase === 'result' ? bonusCash : 0)}C 획득!
                </Text>
              ) : (
                <Text style={styles.alreadyEarned}>이미 보상을 받은 도안이에요</Text>
              )}
              <Text style={styles.totalCash}>
                보유 캐시: {totalCash + (roulettePhase === 'result' ? bonusCash : 0)}C
              </Text>
            </View>

            {/* 룰렛 */}
            {earnedCash > 0 && roulettePhase === 'idle' && (
              <TouchableOpacity style={styles.rouletteBtn} onPress={handleWatchAd}>
                <Text style={styles.rouletteBtnText}>🎰 광고 보고 보상 뻥튀기!</Text>
              </TouchableOpacity>
            )}
            {(roulettePhase === 'spinning' || roulettePhase === 'result') && (
              <View style={styles.rouletteBox}>
                <Text style={styles.rouletteLabel}>
                  {roulettePhase === 'spinning' ? '🎰 배율 추첨 중...' : '🎉 당첨!'}
                </Text>
                <View style={styles.multiplierRow}>
                  {MULTIPLIERS.map((m, i) => (
                    <View
                      key={m}
                      style={[
                        styles.multiplierCell,
                        highlightIdx === i && styles.multiplierCellActive,
                        roulettePhase === 'result' && winnerIdx === i && styles.multiplierCellWinner,
                      ]}
                    >
                      <Text style={[
                        styles.multiplierText,
                        (highlightIdx === i || (roulettePhase === 'result' && winnerIdx === i)) && styles.multiplierTextActive,
                      ]}>
                        {m}x
                      </Text>
                    </View>
                  ))}
                </View>
                {roulettePhase === 'result' && (
                  <Text style={styles.bonusText}>
                    +{bonusCash}C 추가 지급!
                  </Text>
                )}
              </View>
            )}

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
                      cellStyle="mosaic"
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
          </ScrollView>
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
    backgroundColor: '#1a1740',
    borderRadius: 32,
    width: '100%',
    maxHeight: height * 0.88,
    borderWidth: 1.5,
    borderColor: 'rgba(167,139,250,0.5)',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
    overflow: 'hidden',
  },
  scrollContent: {
    padding: 24,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 52,
    marginBottom: 6,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 14,
  },
  cashBox: {
    backgroundColor: 'rgba(251,191,36,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(251,191,36,0.45)',
    borderRadius: 18,
    paddingHorizontal: 28,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
    gap: 4,
    width: '100%',
  },
  earnedCash: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fbbf24',
    letterSpacing: 0.5,
  },
  alreadyEarned: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
  },
  totalCash: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },
  rouletteBtn: {
    backgroundColor: 'rgba(167,139,250,0.18)',
    borderWidth: 1.5,
    borderColor: '#a78bfa',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginBottom: 14,
    width: '100%',
  },
  rouletteBtnText: {
    color: '#c4b5fd',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  rouletteBox: {
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  rouletteLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  multiplierRow: {
    flexDirection: 'row',
    gap: 8,
  },
  multiplierCell: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  multiplierCellActive: {
    backgroundColor: 'rgba(167,139,250,0.3)',
    borderColor: '#a78bfa',
  },
  multiplierCellWinner: {
    backgroundColor: 'rgba(251,191,36,0.3)',
    borderColor: '#fbbf24',
    borderWidth: 2,
  },
  multiplierText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 18,
    fontWeight: '700',
  },
  multiplierTextActive: {
    color: '#fff',
  },
  bonusText: {
    color: '#fbbf24',
    fontSize: 18,
    fontWeight: 'bold',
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
    backgroundColor: 'rgba(251,191,36,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(251,191,36,0.4)',
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  shareBtnText: {
    color: '#fbbf24',
    fontSize: 14,
    fontWeight: '700',
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(167,139,250,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(167,139,250,0.4)',
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  galleryBtnText: {
    color: '#a78bfa',
    fontSize: 14,
    fontWeight: '700',
  },
  closeBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 22,
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
