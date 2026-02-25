import React, { useMemo, useRef, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Pressable, Animated,
  StyleSheet, Dimensions, SafeAreaView,
  Platform, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PAGES } from '../pages';
import { PageMeta } from '../types';
import PixelGrid from '../components/PixelGrid';
import { useAllProgress, PageProgress } from '../hooks/useProgress';
import { useCustomPages } from '../hooks/useCustomPages';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
const CARD_SIZE  = (width - 48) / 2;
const THUMB_SIZE = CARD_SIZE - 24;

interface Props {
  onSelectPage: (pageId: string) => void;
  onGoToMyRoom: () => void;
  onGoToConverter: () => void;
  onGoToSettings: () => void;
  refreshKey?: number;
}

function Thumbnail({ item, progress }: { item: PageMeta; progress?: PageProgress }) {
  const cols     = item.grid[0]?.length ?? 1;
  const cellSize = THUMB_SIZE / cols;

  const filledCells = useMemo(() => {
    if (!progress || progress.status === 'unstarted') return {};
    if (progress.status === 'completed') {
      const filled: Record<string, boolean> = {};
      item.grid.forEach((row, r) =>
        row.forEach((v, c) => { if (v > 0) filled[`${r}_${c}`] = true; })
      );
      return filled;
    }
    return progress.filledCells;
  }, [item.grid, progress]);

  const displayMode = (!progress || progress.status === 'unstarted') ? 'grayscale' as const : 'normal' as const;

  return (
    <PixelGrid
      grid={item.grid}
      numberColors={item.numberColors}
      filledCells={filledCells}
      cellSize={cellSize}
      displayMode={displayMode}
    />
  );
}

function AnimatedCard({ children, onPress }: { children: React.ReactNode; onPress: () => void }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const onPressIn = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, tension: 150, friction: 10 }).start();
  }, []);
  const onPressOut = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 150, friction: 10 }).start();
  }, []);

  return (
    <Pressable onPressIn={onPressIn} onPressOut={onPressOut} onPress={onPress} style={{ flex: 1 }}>
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen({ onSelectPage, onGoToMyRoom, onGoToConverter, onGoToSettings, refreshKey }: Props) {
  const { customPages } = useCustomPages(refreshKey);
  const allPages = useMemo(() => [...PAGES, ...customPages], [customPages]);
  const { progressMap } = useAllProgress(refreshKey, allPages);

  const renderItem = ({ item }: { item: PageMeta }) => {
    const progress = progressMap[item.id];

    return (
      <View style={styles.cardWrapper}>
        <AnimatedCard onPress={() => onSelectPage(item.id)}>
          <View style={styles.thumb} pointerEvents="none">
            <Thumbnail item={item} progress={progress} />
            {progress?.status === 'completed' && (
              <View style={styles.completeBadge}>
                <MaterialCommunityIcons name="check-decagram" size={22} color="#a78bfa" />
              </View>
            )}
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSubtitle}>{item.subtitle}</Text>

          {progress?.status === 'in_progress' && (
            <View style={styles.progressSection}>
              <View style={styles.miniProgressBar}>
                <View style={[styles.miniProgressFill, { width: `${progress.percentage}%` as any }]} />
              </View>
              <Text style={styles.progressLabel}>{progress.percentage}%</Text>
            </View>
          )}
          {progress?.status === 'completed' && (
            <Text style={styles.completedLabel}>CLEAR</Text>
          )}
          {(!progress || progress.status === 'unstarted') && (
            <Text style={styles.newLabel}>NEW</Text>
          )}
        </AnimatedCard>
      </View>
    );
  };

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={onGoToConverter} style={styles.createBtn}>
            <MaterialCommunityIcons name="plus-circle-outline" size={18} color="#34d399" />
            <Text style={styles.createBtnText}>만들기</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{'💎 보석 컬러링'}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TouchableOpacity onPress={onGoToMyRoom} style={styles.myRoomBtn}>
              <MaterialCommunityIcons name="image-frame" size={18} color="#a78bfa" />
              <Text style={styles.myRoomBtnText}>마이룸</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onGoToSettings} style={styles.settingsBtn}>
              <MaterialCommunityIcons name="cog-outline" size={20} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.subtitle}>보석을 채워 아름다운 작품을 완성하세요</Text>
        <FlatList
          data={allPages}
          keyExtractor={item => item.id}
          numColumns={2}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe:     { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 20,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52,211,153,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  createBtnText: {
    color: '#34d399',
    fontSize: 13,
    fontWeight: '600',
  },
  myRoomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(167,139,250,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  myRoomBtnText: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginBottom: 20,
  },
  list: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  cardWrapper: {
    flex: 1,
    margin: 6,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  thumb: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0ede8',
  },
  completeBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(30,27,75,0.85)',
    borderRadius: 12,
    padding: 2,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 10,
  },
  cardSubtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 2,
  },
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
    width: '100%',
  },
  miniProgressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#a78bfa',
    borderRadius: 2,
  },
  progressLabel: {
    color: '#a78bfa',
    fontSize: 11,
    fontWeight: '600',
  },
  completedLabel: {
    color: '#a78bfa',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    letterSpacing: 1,
  },
  newLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
  },
  settingsBtn: {
    padding: 6,
  },
});
