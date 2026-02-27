import React, { useEffect, useRef } from 'react';
import { Animated, TouchableOpacity, StyleSheet, Text, View, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// 보석이 등장할 수 있는 영역 (헤더/하단 UI 피해서)
const GEM_AREA_TOP    = height * 0.15;
const GEM_AREA_BOTTOM = height * 0.65;
const GEM_AREA_LEFT   = 40;
const GEM_AREA_RIGHT  = width - 80;
const GEM_SIZE        = 64;
const VISIBLE_SECONDS = 5;

export interface GemPosition {
  x: number;
  y: number;
}

export function randomGemPosition(): GemPosition {
  return {
    x: GEM_AREA_LEFT + Math.random() * (GEM_AREA_RIGHT - GEM_AREA_LEFT),
    y: GEM_AREA_TOP  + Math.random() * (GEM_AREA_BOTTOM - GEM_AREA_TOP),
  };
}

interface Props {
  position: GemPosition;
  onCatch: () => void;
  onExpire: () => void;
}

export default function GoldenGemPopup({ position, onCatch, onExpire }: Props) {
  const scaleAnim    = useRef(new Animated.Value(0)).current;
  const floatAnim    = useRef(new Animated.Value(0)).current;
  const opacityAnim  = useRef(new Animated.Value(0)).current;
  const timerAnim    = useRef(new Animated.Value(1)).current;
  const caughtRef    = useRef(false);

  useEffect(() => {
    // 등장 애니메이션
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // 둥둥 떠다니는 loop 애니메이션
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -10, duration: 700, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue:   0, duration: 700, useNativeDriver: true }),
      ])
    ).start();

    // 타이머 바 감소
    Animated.timing(timerAnim, {
      toValue: 0,
      duration: VISIBLE_SECONDS * 1000,
      useNativeDriver: false,
    }).start();

    // 시간 초과 시 사라지기
    const expireTimer = setTimeout(() => {
      if (!caughtRef.current) {
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }).start(() => onExpire());
      }
    }, VISIBLE_SECONDS * 1000);

    return () => clearTimeout(expireTimer);
  }, []);

  const handlePress = () => {
    if (caughtRef.current) return;
    caughtRef.current = true;
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1.6, useNativeDriver: true, tension: 100, friction: 5 }),
      Animated.timing(opacityAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => onCatch());
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          left: position.x,
          top: position.y,
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }, { translateY: floatAnim }],
        },
      ]}
      pointerEvents="box-none"
    >
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        <View style={styles.gemWrapper}>
          <Text style={styles.gemEmoji}>💎</Text>
          <Text style={styles.gemLabel}>터치!</Text>
        </View>
        {/* 타이머 바 */}
        <View style={styles.timerBar}>
          <Animated.View
            style={[
              styles.timerFill,
              {
                width: timerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 999,
    elevation: 20, // Android: canvasInner(elevation:8)보다 높아야 위에 표시됨
  },
  gemWrapper: {
    width: GEM_SIZE,
    height: GEM_SIZE,
    borderRadius: GEM_SIZE / 2,
    backgroundColor: 'rgba(251,191,36,0.2)',
    borderWidth: 2,
    borderColor: '#fbbf24',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#fbbf24',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 12,
    elevation: 12,
  },
  gemEmoji: {
    fontSize: 28,
  },
  gemLabel: {
    color: '#fbbf24',
    fontSize: 10,
    fontWeight: '700',
    marginTop: -2,
  },
  timerBar: {
    width: GEM_SIZE,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    marginTop: 4,
    overflow: 'hidden',
  },
  timerFill: {
    height: '100%',
    backgroundColor: '#fbbf24',
    borderRadius: 2,
  },
});
