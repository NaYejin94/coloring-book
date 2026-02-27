import React, { useState, useCallback } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { sendGiftCard } from '../services/giftishow';

export interface GiftItem {
  id: string;
  icon: string;
  brand: string;
  name: string;
  cost: number;
  goodsCode: string;
}

interface Props {
  item: GiftItem | null;
  visible: boolean;
  onClose: () => void;
  /** 교환 성공 시 부모에서 포인트 차감하도록 콜백 */
  onSuccess: (cost: number) => void;
}

type Stage = 'input' | 'loading' | 'done';

export default function ExchangeModal({ item, visible, onClose, onSuccess }: Props) {
  const [stage, setStage] = useState<Stage>('input');
  const [phone, setPhone] = useState('');
  const [resultOk, setResultOk] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  const reset = useCallback(() => {
    setStage('input');
    setPhone('');
    setResultOk(false);
    setResultMsg('');
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleConfirm = useCallback(async () => {
    if (!item) return;

    const normalized = phone.replace(/[^0-9]/g, '');
    if (!/^010\d{8}$/.test(normalized)) {
      setResultOk(false);
      setResultMsg('올바른 휴대폰 번호를 입력해 주세요.\n(010-XXXX-XXXX 형식)');
      setStage('done');
      return;
    }

    setStage('loading');
    try {
      const orderId = `${item.id}_${Date.now()}`;
      const result = await sendGiftCard({
        goodsCode: item.goodsCode,
        phoneNumber: normalized,
        orderId,
      });

      if (result.success) {
        setResultOk(true);
        setResultMsg('기프티콘이 카카오톡으로 발송되었어요!\n잠시 후 확인해 주세요.');
        onSuccess(item.cost);
      } else {
        setResultOk(false);
        setResultMsg(result.message || '교환에 실패했어요. 다시 시도해 주세요.');
      }
    } catch (err: any) {
      setResultOk(false);
      setResultMsg(err.message || '네트워크 오류가 발생했어요.');
    }
    setStage('done');
  }, [item, phone, onSuccess]);

  if (!item) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          {/* 상품 정보 */}
          <Text style={styles.emoji}>{item.icon}</Text>
          <Text style={styles.brand}>{item.brand}</Text>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.costBadge}>
            <MaterialCommunityIcons name="diamond-stone" size={14} color="#D97706" />
            <Text style={styles.costText}>{item.cost.toLocaleString()}C 차감</Text>
          </View>

          <View style={styles.divider} />

          {/* 전화번호 입력 */}
          {stage === 'input' && (
            <>
              <Text style={styles.label}>기프티콘 받을 휴대폰 번호</Text>
              <TextInput
                style={styles.input}
                placeholder="010-1234-5678"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={13}
                autoFocus
              />
              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.cancelBtn} onPress={handleClose}>
                  <Text style={styles.cancelText}>취소</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
                  <Text style={styles.confirmText}>교환하기</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* 로딩 */}
          {stage === 'loading' && (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#D946EF" />
              <Text style={styles.loadingText}>기프티콘 발송 중...</Text>
            </View>
          )}

          {/* 결과 */}
          {stage === 'done' && (
            <View style={styles.center}>
              <MaterialCommunityIcons
                name={resultOk ? 'check-circle' : 'alert-circle'}
                size={52}
                color={resultOk ? '#22C55E' : '#EF4444'}
              />
              <Text style={[styles.resultText, { color: resultOk ? '#16A34A' : '#DC2626' }]}>
                {resultMsg}
              </Text>
              <TouchableOpacity style={styles.doneBtn} onPress={handleClose}>
                <Text style={styles.confirmText}>확인</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  emoji: { fontSize: 40, marginBottom: 8 },
  brand: { color: '#94A3B8', fontSize: 12, fontWeight: '600', marginBottom: 2 },
  name: {
    color: '#1E293B', fontSize: 16, fontWeight: '700',
    textAlign: 'center', marginBottom: 8,
  },
  costBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  costText: { color: '#D97706', fontSize: 13, fontWeight: '700' },
  divider: {
    width: '100%', height: 1,
    backgroundColor: 'rgba(0,0,0,0.07)', marginVertical: 18,
  },
  label: {
    alignSelf: 'flex-start',
    color: '#475569', fontSize: 13, fontWeight: '600', marginBottom: 8,
  },
  input: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#1E293B',
    marginBottom: 16,
  },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  cancelBtn: {
    flex: 1, backgroundColor: '#F1F5F9',
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  cancelText: { color: '#64748B', fontSize: 15, fontWeight: '700' },
  confirmBtn: {
    flex: 1, backgroundColor: '#D946EF',
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  confirmText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  center: { alignItems: 'center', paddingVertical: 8, gap: 14, width: '100%' },
  loadingText: { color: '#64748B', fontSize: 14 },
  resultText: {
    fontSize: 15, fontWeight: '600',
    textAlign: 'center', lineHeight: 24,
  },
  doneBtn: {
    backgroundColor: '#D946EF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 40,
  },
});
