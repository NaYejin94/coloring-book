import React from 'react';
import {
  View, Text, TouchableOpacity, Switch, StyleSheet,
  SafeAreaView, Platform, StatusBar, Alert, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSettings } from '../hooks/useSettings';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;

interface Props {
  onBack: () => void;
  onResetDone: () => void;
}

export default function SettingsScreen({ onBack, onResetDone }: Props) {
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
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.headerBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="rgba(255,255,255,0.85)" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>설정</Text>
          <View style={{ width: 34 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* 효과음 */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons
                name={settings.soundEnabled ? 'volume-high' : 'volume-off'}
                size={22}
                color="#a78bfa"
              />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>효과음</Text>
                <Text style={styles.rowDesc}>보석 터치 사운드 및 완성 효과음</Text>
              </View>
            </View>
            <Switch
              value={settings.soundEnabled}
              onValueChange={setSoundEnabled}
              trackColor={{ false: 'rgba(255,255,255,0.15)', true: 'rgba(167,139,250,0.5)' }}
              thumbColor={settings.soundEnabled ? '#a78bfa' : '#64748b'}
            />
          </View>

          {/* 진동 */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialCommunityIcons
                name={settings.vibrationEnabled ? 'vibrate' : 'vibrate-off'}
                size={22}
                color="#a78bfa"
              />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>진동</Text>
                <Text style={styles.rowDesc}>보석 터치 시 햅틱 피드백</Text>
              </View>
            </View>
            <Switch
              value={settings.vibrationEnabled}
              onValueChange={setVibrationEnabled}
              trackColor={{ false: 'rgba(255,255,255,0.15)', true: 'rgba(167,139,250,0.5)' }}
              thumbColor={settings.vibrationEnabled ? '#a78bfa' : '#64748b'}
            />
          </View>

          {/* 초기화 */}
          <TouchableOpacity style={styles.resetRow} onPress={handleReset}>
            <MaterialCommunityIcons name="delete-sweep" size={22} color="#f87171" />
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: '#f87171' }]}>모든 진행 초기화</Text>
              <Text style={styles.rowDesc}>모든 도안의 색칠 데이터를 삭제합니다</Text>
            </View>
          </TouchableOpacity>

          {/* 앱 정보 */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>보석 컬러링 v1.0.0</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerBtn: { padding: 6 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  content: {
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  rowDesc: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    marginTop: 2,
  },
  resetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(248,113,113,0.08)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.15)',
    marginTop: 12,
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
  },
  footerText: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 13,
  },
});
