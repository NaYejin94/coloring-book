import React, { useMemo, useRef, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Alert,
  StyleSheet, Dimensions, SafeAreaView,
  Platform, StatusBar,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PAGES } from '../pages';
import { PageMeta } from '../types';
import PixelGrid from '../components/PixelGrid';
import { useAllProgress, PageProgress } from '../hooks/useProgress';
import { useCustomPages } from '../hooks/useCustomPages';
import { usePoints } from '../hooks/usePoints';
import { shareArtwork } from '../utils/sharing';

const SHARE_POINT_REWARD = 10; // 공유 1회당 적립 캐시

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
const FRAME_SIZE = (width - 56) / 2;
const ART_SIZE   = FRAME_SIZE - 28;

interface Props {
  onSelectPage: (pageId: string) => void;
  navHeight: number;
}

function FramedArtwork({
  page, progress, onShareSuccess,
}: {
  page: PageMeta;
  progress: PageProgress;
  onShareSuccess?: () => void;
}) {
  const cols = page.grid[0]?.length ?? 1;
  const cellSize = ART_SIZE / cols;
  const captureRef = useRef<View>(null);

  const handleShare = async () => {
    const ok = await shareArtwork(captureRef, page.title);
    if (ok && onShareSuccess) onShareSuccess();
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
          <MaterialCommunityIcons name="share-variant" size={14} color="#D946EF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function MyRoomScreen({ onSelectPage, navHeight }: Props) {
  const { customPages } = useCustomPages();
  const allPages = useMemo(() => [...PAGES, ...customPages], [customPages]);
  const { progressMap, loading } = useAllProgress(undefined, allPages);
  const { addBonus } = usePoints();

  const completedPages = useMemo(() =>
    allPages.filter(p => progressMap[p.id]?.status === 'completed'),
    [allPages, progressMap]
  );

  const handleShareSuccess = useCallback(() => {
    addBonus(SHARE_POINT_REWARD);
    Alert.alert(
      '공유 완료! 🎉',
      `작품을 공유해줘서 감사해요!\n${SHARE_POINT_REWARD}C가 적립되었습니다.`,
      [{ text: '확인' }],
    );
  }, [addBonus]);

  const renderItem = ({ item }: { item: PageMeta }) => (
    <TouchableOpacity
      style={styles.itemWrapper}
      activeOpacity={0.85}
      onPress={() => onSelectPage(item.id)}
    >
      <FramedArtwork
        page={item}
        progress={progressMap[item.id]}
        onShareSuccess={handleShareSuccess}
      />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>
        {/* 헤더 */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>내 컬렉션</Text>
            <Text style={styles.headerSub}>
              {completedPages.length > 0
                ? `완성한 작품 ${completedPages.length}점`
                : '보석으로 채운 나만의 전시관'}
            </Text>
          </View>
          <MaterialCommunityIcons name="image-frame" size={24} color="#D946EF" />
        </View>

        {!loading && completedPages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconWrap}>
              <MaterialCommunityIcons name="image-frame" size={52} color="#A78BFA" />
            </View>
            <Text style={styles.emptyTitle}>아직 완성한 작품이 없어요</Text>
            <Text style={styles.emptySubtitle}>보석을 채워 첫 번째 작품을 완성해보세요!</Text>
          </View>
        ) : (
          <FlatList
            data={completedPages}
            keyExtractor={item => item.id}
            numColumns={2}
            renderItem={renderItem}
            contentContainerStyle={[styles.list, { paddingBottom: navHeight + 16 }]}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FD',
  },
  safe: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: {
    color: '#1E293B',
    fontSize: 20,
    fontWeight: '800',
  },
  headerSub: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },

  list: {
    paddingHorizontal: 12,
    paddingTop: 16,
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
    borderColor: '#C4A66A',
    borderRadius: 4,
    padding: 4,
    backgroundColor: '#8B7355',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 6,
  },
  frameMat: {
    backgroundColor: '#F5F0E8',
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
    color: '#1E293B',
    fontSize: 13,
    fontWeight: '600',
  },
  frameShareBtn: {
    backgroundColor: '#FDF4FF',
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
  emptyIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#FDF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    color: '#1E293B',
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
