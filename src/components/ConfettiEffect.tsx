import React, { useEffect, useMemo } from 'react';
import { Animated, StyleSheet, Dimensions, View } from 'react-native';

const { width, height } = Dimensions.get('window');

// 보석 앱 테마에 맞는 젬 컬러
const GEM_COLORS = [
  '#ef4444', // 루비
  '#3b82f6', // 사파이어
  '#22c55e', // 에메랄드
  '#a855f7', // 자수정
  '#f59e0b', // 토파즈
  '#f472b6', // 로즈쿼츠
  '#06b6d4', // 아쿠아마린
  '#fbbf24', // 황금
];

const PARTICLE_COUNT = 60;

interface Particle {
  id: number;
  targetX: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  shape: 'rect' | 'circle';
  rotateEnd: number;
  x: Animated.Value;
  y: Animated.Value;
  rotate: Animated.Value;
  opacity: Animated.Value;
}

interface Props {
  onComplete?: () => void;
}

export default function ConfettiEffect({ onComplete }: Props) {
  // 파티클은 마운트 시 한 번만 생성
  const particles = useMemo<Particle[]>(() =>
    Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const startX  = Math.random() * width;
      const targetX = startX + (Math.random() - 0.5) * 220;
      const delay    = Math.random() * 500;
      const duration = 1600 + Math.random() * 1000;
      const size     = 5 + Math.random() * 8;
      const rotateEnd = (Math.random() - 0.5) * 720;
      return {
        id: i,
        targetX,
        delay,
        duration,
        size,
        color: GEM_COLORS[i % GEM_COLORS.length],
        shape: (i % 3 === 0 ? 'circle' : 'rect') as 'circle' | 'rect',
        rotateEnd,
        x:       new Animated.Value(startX),
        y:       new Animated.Value(-20 - Math.random() * 80),
        rotate:  new Animated.Value(0),
        opacity: new Animated.Value(1),
      };
    }), []
  );

  useEffect(() => {
    const anims = particles.map(p => {
      const fadeStart    = p.delay + p.duration * 0.55;
      const fadeDuration = p.duration * 0.45;

      return Animated.parallel([
        // X 방향 이동 (살짝 흘러가는 효과)
        Animated.timing(p.x, {
          toValue: p.targetX,
          duration: p.duration,
          delay: p.delay,
          useNativeDriver: true,
        }),
        // Y 방향 낙하
        Animated.timing(p.y, {
          toValue: height * 0.9,
          duration: p.duration,
          delay: p.delay,
          useNativeDriver: true,
        }),
        // 회전
        Animated.timing(p.rotate, {
          toValue: 1,
          duration: p.duration,
          delay: p.delay,
          useNativeDriver: true,
        }),
        // 페이드 아웃 (낙하 중간부터)
        Animated.sequence([
          Animated.delay(fadeStart),
          Animated.timing(p.opacity, {
            toValue: 0,
            duration: fadeDuration,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });

    const all = Animated.parallel(anims);
    all.start(() => onComplete?.());
    return () => all.stop();
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map(p => {
        // rotate: 0→1 → '0deg'→'${rotateEnd}deg'
        const rotateDeg = p.rotate.interpolate({
          inputRange:  [0, 1],
          outputRange: ['0deg', `${p.rotateEnd}deg`],
        });

        return (
          <Animated.View
            key={p.id}
            style={{
              position: 'absolute',
              width:        p.shape === 'rect' ? p.size * 1.6 : p.size,
              height:       p.size,
              borderRadius: p.shape === 'circle' ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity: p.opacity,
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                { rotate: rotateDeg },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
