import React from 'react';
import {
  View, Text, TouchableOpacity, Switch, StyleSheet,
  SafeAreaView, Platform, StatusBar, Alert, ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSettings } from '../hooks/useSettings';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

interface Props {
  onResetDone: () => void;
  navHeight: number;
}

export default function SettingsScreen({ onResetDone, navHeight }: Props) {
  const { settings, setSoundEnabled, setVibrationEnabled, resetAllProgress } = useSettings();

  const handleReset = () => {
    Alert.alert(
      '진행 초기화',
      '모든 도안의 색칠 진행 상황이 삭제됩니다.\n되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: async () => {
            await resetAllProgress();
            Alert.alert('완료', '모든 진행이 초기화되었습니다.');
            onResetDone();
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>설정</Text>
          <MaterialCommunityIcons name="cog" size={22} color="#7C3AED" />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: navHeight + 16 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* 앱 정보 카드 */}
          <View style={styles.profileCard}>
            <View style={styles.profileIconWrap}>
              <Text style={{ fontSize: 36 }}>💎</Text>
            </View>
            <Text style={styles.profileAppName}>힐링다이아</Text>
            <Text style={styles.profileVersion}>v1.0.0</Text>
          </View>

          <Text style={styles.sectionLabel}>앱 설정</Text>

          {/* 효과음 */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#EDE9FE' }]}>
                <MaterialCommunityIcons
                  name={settings.soundEnabled ? 'volume-high' : 'volume-off'}
                  size={20}
                  color="#7C3AED"
                />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>효과음</Text>
                <Text style={styles.rowDesc}>보석 터치 사운드 및 완성 효과음</Text>
              </View>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: '#E2E8F0', true: '#C4B5FD' }}
              thumbColor={settings.soundEnabled ? '#7C3AED' : '#fff'}
            />
          </View>

          {/* 진동 */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#EDE9FE' }]}>
                <MaterialCommunityIcons
                  name={settings.vibrationEnabled ? 'vibrate' : 'vibrate-off'}
                  size={20}
                  color="#7C3AED"
                />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>진동</Text>
                <Text style={styles.rowDesc}>보석 터치 시 햅틱 피드백</Text>
              </View>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={setVibrationEnabled}
              trackColor={{ false: '#E2E8F0', true: '#C4B5FD' }}
              thumbColor={settings.vibrationEnabled ? '#7C3AED' : '#fff'}
            />
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 20 }]}>데이터 관리</Text>

          {/* 초기화 */}
          <TouchableOpacity style={styles.resetRow} onPress={handleReset}>
            <View style={[styles.iconWrap, { backgroundColor: '#FEE2E2' }]}>
              <MaterialCommunityIcons name="delete-sweep" size={20} color="#EF4444" />
            </View>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: '#EF4444' }]}>모든 진행 초기화</Text>
              <Text style={styles.rowDesc}>모든 도안의 색칠 데이터를 삭제합니다</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
          </TouchableOpacity>

          {/* 개인정보 처리방침 링크 (표시용) */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>보석 컬러링 by 힐링다이아</Text>
            <Text style={styles.footerSub}>문의: nayejin259@gmail.com</Text>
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

  content: {
    padding: 16,
    gap: 10,
  },

  // 프로필 카드
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  profileIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  profileAppName: {
    color: '#1E293B',
    fontSize: 18,
    fontWeight: '800',
  },
  profileVersion: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
  },

  sectionLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
    marginLeft: 4,
    textTransform: 'uppercase',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  rowTitle: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '600',
  },
  rowDesc: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },

  resetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF5F5',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },

  footer: {
    alignItems: 'center',
    marginTop: 32,
    gap: 4,
  },
  footerText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '500',
  },
  footerSub: {
    color: '#CBD5E1',
    fontSize: 11,
  },
});
