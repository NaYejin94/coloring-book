import React from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: 'palette' as const,
    title: '색상 선택',
    desc: '아래 팔레트에서 채울 색상 번호를 눌러 선택하세요. 해당 번호의 칸들이 밝게 표시돼요.',
  },
  {
    icon: 'gesture-tap' as const,
    title: '보석 박기',
    desc: '선택한 색상의 번호가 적힌 칸을 터치하면 반짝이는 보석이 딱! 하고 박혀요.',
  },
  {
    icon: 'gesture-swipe' as const,
    title: '드래그로 연속 칠하기',
    desc: '손가락을 끌면 여러 칸을 한 번에 채울 수 있어요. 같은 번호 칸만 채워져요.',
  },
  {
    icon: 'check-circle-outline' as const,
    title: '완성하기',
    desc: '모든 칸을 보석으로 채우면 완성! 빛나는 보석 작품이 탄생해요.',
  },
  {
    icon: 'content-save-outline' as const,
    title: '자동 저장',
    desc: '진행상황은 자동 저장돼요. 앱을 껐다 켜도 이어서 할 수 있어요.',
  },
  {
    icon: 'eye-outline' as const,
    title: '완성 예시 보기',
    desc: '상단 팔레트(🎨) 버튼을 누르면 완성된 모습을 미리 볼 수 있어요.',
  },
];

export default function GuideModal({ visible, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>💎 사용 방법</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {STEPS.map((step, i) => (
              <View key={i} style={styles.step}>
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons name={step.icon} size={24} color="#a78bfa" />
                </View>
                <View style={styles.stepText}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.stepDesc}>{step.desc}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>보석 채우러 가기!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: '#1e1b4b',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.3)',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(167,139,250,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: { flex: 1 },
  stepTitle: {
    color: '#c4b5fd',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  stepDesc: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    lineHeight: 18,
  },
  closeBtn: {
    marginTop: 20,
    backgroundColor: '#7c3aed',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
