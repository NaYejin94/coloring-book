import React, { useMemo, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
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
import { shareArtwork } from '../utils/sharing';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
const FRAME_SIZE = (width - 56) / 2;
const ART_SIZE   = FRAME_SIZE - 28;

interface Props {
  onBack: () => void;
  onSelectPage: (pageId: string) => void;
}

function FramedArtwork({ page, progress }: { page: PageMeta; progress: PageProgress }) {
  const cols = page.grid[0]?.length ?? 1;
  const cellSize = ART_SIZE / cols;
  const captureRef = useRef<View>(null);

  const handleShare = () => {
    shareArtwork(captureRef, page.title);
  };

  return (
    <View style={styles.frameOuter}>
      <View ref={captureRef} collapsable={false}>
        <View style={styles.frameBorder}>
          <View style={styles.frameMat}>
            <PixelGrid
              grid={page.grid}
              numberColors={page.numberColors}
              filledCells={progress.filledCells}
              cellSize={cellSize}
            />
          </View>
        </View>
      </View>
      <View style={styles.frameTitleRow}>
        <Text style={styles.frameTitle}>{page.title}</Text>
        <TouchableOpacity onPress={handleShare} style={styles.frameShareBtn}>
          <MaterialCommunityIcons name="share-variant" size={14} color="#fbbf24" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function MyRoomScreen({ onBack, onSelectPage }: Props) {
  const { customPages } = useCustomPages();
  const allPages = useMemo(() => [...PAGES, ...customPages], [customPages]);
  const { progressMap, loading } = useAllProgress(undefined, allPages);

  const completedPages = useMemo(() =>
    allPages.filter(p => progressMap[p.id]?.status === 'completed'),
    [allPages, progressMap]
  );

  const renderItem = ({ item }: { item: PageMeta }) => (
    <TouchableOpacity
      style={styles.itemWrapper}
      activeOpacity={0.85}
      onPress={() => onSelectPage(item.id)}
    >
      <FramedArtwork page={item} progress={progressMap[item.id]} />
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={['#2d1b69', '#1a1147', '#0d0a2e']} style={styles.gradient}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.headerBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="rgba(255,255,255,0.85)" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>마이룸</Text>
          <View style={{ width: 34 }} />
        </View>
        <Text style={styles.headerSubtitle}>
          {completedPages.length > 0
            ? `완성한 작품 ${completedPages.length}점`
            : '나만의 보석 전시관'}
        </Text>

        {!loading && completedPages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="image-frame" size={64} color="rgba(167,139,250,0.3)" />
            <Text style={styles.emptyTitle}>아직 완성한 작품이 없어요</Text>
            <Text style={styles.emptySubtitle}>보석을 채워 첫 번째 작품을 완성해보세요!</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={onBack}>
              <Text style={styles.emptyBtnText}>보석 채우러 가기</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={completedPages}
            keyExtractor={item => item.id}
            numColumns={2}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe:     { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerBtn:   { padding: 6 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  list: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  itemWrapper: {
    flex: 1,
    margin: 6,
    alignItems: 'center',
  },
  frameOuter: {
    alignItems: 'center',
  },
  frameBorder: {
    borderWidth: 3,
    borderColor: '#c4a66a',
    borderRadius: 4,
    padding: 4,
    backgroundColor: '#8b7355',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 8,
  },
  frameMat: {
    backgroundColor: '#f5f0e8',
    padding: 6,
    borderRadius: 2,
  },
  frameTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  frameTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  frameShareBtn: {
    backgroundColor: 'rgba(251,191,36,0.15)',
    borderRadius: 10,
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyBtn: {
    backgroundColor: '#7c3aed',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  emptyBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
