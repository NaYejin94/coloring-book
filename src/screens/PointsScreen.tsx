import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, SafeAreaView, Platform, StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePoints } from '../hooks/usePoints';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

interface GiftItem {
  id: string;
  icon: string;
  brand: string;
  name: string;
  cost: number;
}

const GIFT_ITEMS: GiftItem[] = [
  { id: 'cu_1000',       icon: '🏪', brand: 'CU',      name: '편의점 상품권 1,000원',   cost: 1000 },
  { id: 'gs_3000',       icon: '🏪', brand: 'GS25',    name: '편의점 상품권 3,000원',   cost: 3000 },
  { id: 'naverpay_1000', icon: '💳', brand: '네이버페이', name: '포인트 1,000P',         cost: 1000 },
  { id: 'starbucks',     icon: '☕', brand: '스타벅스',  name: '아메리카노 Tall',        cost: 4500 },
  { id: 'culture_5000',  icon: '📚', brand: '문화상품권', name: '문화상품권 5,000원',    cost: 5000 },
  { id: 'pizza_3000',    icon: '🍕', brand: '도미노피자', name: '사이드 할인권 3,000원', cost: 3000 },
];

interface Props {
  navHeight: number;
}

export default function PointsScreen({ navHeight }: Props) {
  const { totalPoints } = usePoints();

  const handleExchange = (item: GiftItem) => {
    if (totalPoints < item.cost) {
      Alert.alert(
        '캐시 부족',
        `${item.brand} ${item.name} 교환에는 ${item.cost.toLocaleString()}C가 필요해요.\n현재 보유: ${totalPoints}C`,
        [{ text: '확인' }],
      );
      return;
    }
    Alert.alert(
      '서비스 준비 중',
      '기프티콘 교환 서비스를 준비 중이에요 😊\n빠르게 오픈할게요!',
      [{ text: '확인' }],
    );
  };

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>캐시 교환소</Text>
          <MaterialCommunityIcons name="gift-outline" size={22} color="#D946EF" />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scroll, { paddingBottom: navHeight + 16 }]}
        >
          {/* 보유 캐시 카드 */}
          <LinearGradient
            colors={['#D946EF', '#C026D3']}
            style={styles.cashCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.cashLabel}>보유 캐시</Text>
            <View style={styles.cashAmountRow}>
              <MaterialCommunityIcons name="diamond-stone" size={32} color="#FDE68A" />
              <Text style={styles.cashAmount}>{totalPoints.toLocaleString()}</Text>
              <Text style={styles.cashUnit}>C</Text>
            </View>
            <Text style={styles.cashRate}>1C ≈ 1원</Text>
          </LinearGradient>

          {/* 준비 중 배너 */}
          <View style={styles.noticeBanner}>
            <MaterialCommunityIcons name="information-outline" size={16} color="#D97706" />
            <Text style={styles.noticeText}>
              기프티콘 교환 서비스 오픈 준비 중이에요! 캐시를 열심히 모아두세요 😊
            </Text>
          </View>

          {/* 교환 상품 목록 */}
          <Text style={styles.sectionTitle}>교환 가능 상품</Text>

          {GIFT_ITEMS.map(item => {
            const canAfford = totalPoints >= item.cost;
            return (
              <View key={item.id} style={styles.itemCard}>
                <Text style={styles.itemIcon}>{item.icon}</Text>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemBrand}>{item.brand}</Text>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <View style={styles.costRow}>
                    <MaterialCommunityIcons name="diamond-stone" size={12} color="#D97706" />
                    <Text style={styles.itemCost}>{item.cost.toLocaleString()}C</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.exchangeBtn, !canAfford && styles.exchangeBtnDisabled]}
                  onPress={() => handleExchange(item)}
                >
                  <Text style={[styles.exchangeBtnText, !canAfford && styles.exchangeBtnTextDisabled]}>
                    {canAfford ? '교환하기' : '캐시 부족'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}

          {/* 이용 안내 */}
          <View style={styles.guideBox}>
            <Text style={styles.guideTitle}>💡 이용 안내</Text>
            <Text style={styles.guideText}>• 캐시는 도안 완성, 출석체크, 퀘스트 완료로 적립돼요</Text>
            <Text style={styles.guideText}>• 황금 보석을 잡으면 즉시 캐시가 지급돼요</Text>
            <Text style={styles.guideText}>• 도안 완성 후 룰렛으로 최대 5배 뻥튀기 가능!</Text>
            <Text style={styles.guideText}>• 교환한 기프티콘은 카카오톡으로 발송돼요</Text>
          </View>
        </ScrollView>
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

  // 헤더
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

  scroll: { padding: 16 },

  // 캐시 카드
  cashCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 14,
  },
  cashLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 8,
  },
  cashAmountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    marginBottom: 6,
  },
  cashAmount: {
    color: '#fff',
    fontSize: 48,
    fontWeight: 'bold',
    lineHeight: 54,
  },
  cashUnit: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 20,
    fontWeight: '600',
    paddingBottom: 6,
  },
  cashRate: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
  },

  // 준비 중 배너
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  noticeText: {
    flex: 1,
    color: '#D97706',
    fontSize: 13,
    lineHeight: 18,
  },

  sectionTitle: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },

  // 상품 카드
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    gap: 12,
  },
  itemIcon: { fontSize: 32 },
  itemInfo: { flex: 1 },
  itemBrand: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 2,
  },
  itemName: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  itemCost: {
    color: '#D97706',
    fontSize: 13,
    fontWeight: '700',
  },
  exchangeBtn: {
    backgroundColor: '#D946EF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  exchangeBtnDisabled: {
    backgroundColor: '#F1F5F9',
  },
  exchangeBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  exchangeBtnTextDisabled: {
    color: '#94A3B8',
  },

  // 이용 안내
  guideBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginTop: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  guideTitle: {
    color: '#1E293B',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  guideText: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 20,
  },
});
