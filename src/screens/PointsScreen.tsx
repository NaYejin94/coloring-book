import React, { useCallback } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, SafeAreaView, Platform, StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePoints } from '../hooks/usePoints';
import { useItems, Inventory } from '../hooks/useItems';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

interface ShopItem {
  id: string;
  icon: string;
  name: string;
  desc: string;
  cost: number;
  grant: Partial<Inventory>;
}

const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'magnifier_3',
    icon: '🔍',
    name: '힌트 3개',
    desc: '선택 색상의 빈 칸을 5초간 강조해요',
    cost: 100,
    grant: { magnifier: 3 },
  },
  {
    id: 'bucket_3',
    icon: '🪣',
    name: '채우기 3개',
    desc: '연결된 같은 색 칸을 한 번에 채워요',
    cost: 150,
    grant: { bucket: 3 },
  },
  {
    id: 'wand_2',
    icon: '🪄',
    name: '자동 완성 2개',
    desc: '선택 색상 전체를 즉시 채워요',
    cost: 300,
    grant: { wand: 2 },
  },
  {
    id: 'bundle_premium',
    icon: '🎁',
    name: '프리미엄 팩',
    desc: '힌트 5개 + 채우기 3개 + 자동 완성 2개',
    cost: 450,
    grant: { magnifier: 5, bucket: 3, wand: 2 },
  },
];

interface Props {
  navHeight: number;
}

export default function PointsScreen({ navHeight }: Props) {
  const { totalPoints, addBonus } = usePoints();
  const { inventory, addItems } = useItems();

  const handleBuy = useCallback((item: ShopItem) => {
    if (totalPoints < item.cost) {
      Alert.alert(
        '캐시 부족',
        `${item.name} 구매에는 ${item.cost.toLocaleString()}C가 필요해요.\n현재 보유: ${totalPoints.toLocaleString()}C`,
        [{ text: '확인' }],
      );
      return;
    }
    Alert.alert(
      `${item.name} 구매`,
      `${item.cost.toLocaleString()}C를 사용해서\n${item.name}을 구매할까요?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '구매하기',
          onPress: async () => {
            await addBonus(-item.cost);
            await addItems(item.grant);
            Alert.alert(
              '구매 완료!',
              `${item.name}이 지급되었어요!\n게임 화면에서 바로 사용할 수 있어요.`,
              [{ text: '확인' }],
            );
          },
        },
      ],
    );
  }, [totalPoints, addBonus, addItems]);

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>아이템 스토어</Text>
          <MaterialCommunityIcons name="storefront-outline" size={22} color="#D946EF" />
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
          </LinearGradient>

          {/* 보유 아이템 현황 */}
          <View style={styles.inventoryCard}>
            <Text style={styles.inventoryTitle}>보유 아이템</Text>
            <View style={styles.inventoryRow}>
              {([
                { key: 'magnifier' as const, icon: '🔍', label: '힌트' },
                { key: 'bucket'    as const, icon: '🪣', label: '채우기' },
                { key: 'wand'      as const, icon: '🪄', label: '자동' },
              ]).map(it => (
                <View key={it.key} style={styles.inventoryItem}>
                  <Text style={styles.inventoryIcon}>{it.icon}</Text>
                  <Text style={styles.inventoryCount}>{inventory[it.key]}</Text>
                  <Text style={styles.inventoryLabel}>{it.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 구매 아이템 목록 */}
          <Text style={styles.sectionTitle}>구매하기</Text>

          {SHOP_ITEMS.map(item => {
            const canAfford = totalPoints >= item.cost;
            return (
              <View key={item.id} style={styles.itemCard}>
                <Text style={styles.itemIcon}>{item.icon}</Text>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDesc}>{item.desc}</Text>
                  <View style={styles.costRow}>
                    <MaterialCommunityIcons name="diamond-stone" size={12} color="#D97706" />
                    <Text style={styles.itemCost}>{item.cost.toLocaleString()}C</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.buyBtn, !canAfford && styles.buyBtnDisabled]}
                  onPress={() => handleBuy(item)}
                >
                  <Text style={[styles.buyBtnText, !canAfford && styles.buyBtnTextDisabled]}>
                    {canAfford ? '구매' : '부족'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}

          {/* 캐시 적립 안내 */}
          <View style={styles.guideBox}>
            <Text style={styles.guideTitle}>💎 캐시 적립 방법</Text>
            <Text style={styles.guideText}>• 소형 도안 완성: 10C</Text>
            <Text style={styles.guideText}>• 대형 도안 완성: 50C</Text>
            <Text style={styles.guideText}>• 완성 후 룰렛: 최대 5배!</Text>
            <Text style={styles.guideText}>• 황금 보석 터치: 5~10C</Text>
            <Text style={styles.guideText}>• 출석체크 & 퀘스트 완료시 추가 적립</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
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
  headerTitle: { color: '#1E293B', fontSize: 20, fontWeight: '800' },

  scroll: { padding: 16 },

  cashCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 14,
  },
  cashLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  cashAmountRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  cashAmount: { color: '#fff', fontSize: 48, fontWeight: 'bold', lineHeight: 54 },
  cashUnit: { color: 'rgba(255,255,255,0.7)', fontSize: 20, fontWeight: '600', paddingBottom: 6 },

  inventoryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inventoryTitle: { color: '#94A3B8', fontSize: 12, fontWeight: '700', marginBottom: 14 },
  inventoryRow: { flexDirection: 'row', justifyContent: 'space-around' },
  inventoryItem: { alignItems: 'center', gap: 4 },
  inventoryIcon: { fontSize: 30 },
  inventoryCount: { color: '#D946EF', fontSize: 22, fontWeight: '800' },
  inventoryLabel: { color: '#94A3B8', fontSize: 11, fontWeight: '600' },

  sectionTitle: { color: '#1E293B', fontSize: 15, fontWeight: '700', marginBottom: 12 },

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
  itemName: { color: '#1E293B', fontSize: 14, fontWeight: '700', marginBottom: 3 },
  itemDesc: { color: '#94A3B8', fontSize: 12, marginBottom: 6, lineHeight: 16 },
  costRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  itemCost: { color: '#D97706', fontSize: 13, fontWeight: '700' },
  buyBtn: {
    backgroundColor: '#D946EF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buyBtnDisabled: { backgroundColor: '#F1F5F9' },
  buyBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  buyBtnTextDisabled: { color: '#94A3B8' },

  guideBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginTop: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  guideTitle: { color: '#1E293B', fontSize: 14, fontWeight: '700', marginBottom: 4 },
  guideText: { color: '#64748B', fontSize: 12, lineHeight: 20 },
});
