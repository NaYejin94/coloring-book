import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ScrollView,
  StyleSheet, Dimensions, SafeAreaView, Alert, ActivityIndicator,
  Platform, StatusBar, KeyboardAvoidingView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import PixelGrid from '../components/PixelGrid';
import ImageProcessor, { ImageProcessorRef, ProcessResult } from '../components/ImageProcessor';
import { saveCustomPage } from '../pages/customPages';
import { PageMeta } from '../types';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) : 0;
const { width } = Dimensions.get('window');
const PREVIEW_SIZE = width - 80;

const GRID_OPTIONS = [20, 30, 40, 50, 60] as const;
const COLOR_OPTIONS = [5, 7, 10, 12, 15, 20] as const;

interface Props {
  onBack: () => void;
  onSaved: (pageId: string) => void;
}

export default function ImageConverterScreen({ onBack, onSaved }: Props) {
  const processorRef = useRef<ImageProcessorRef>(null);

  const [gridSize,   setGridSize]   = useState<number>(40);
  const [colorCount, setColorCount] = useState<number>(10);
  const [title,      setTitle]      = useState('');
  const [subtitle,   setSubtitle]   = useState('');

  const [imageUri,    setImageUri]    = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [processing,  setProcessing]  = useState(false);
  const [result,      setResult]      = useState<ProcessResult | null>(null);
  const [saving,      setSaving]      = useState(false);

  const doProcess = useCallback(async (base64: string, mime: string) => {
    if (!processorRef.current) return;
    setProcessing(true);
    try {
      const dataUri = `data:${mime};base64,${base64}`;
      const res = await processorRef.current.processImage(dataUri, gridSize, colorCount);
      setResult(res);
    } catch {
      Alert.alert('오류', '이미지 처리에 실패했습니다.');
    } finally {
      setProcessing(false);
    }
  }, [gridSize, colorCount]);

  const pickImage = useCallback(async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('권한 필요', '갤러리 접근 권한이 필요합니다.'); return; }
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, base64: true });
    if (picked.canceled || !picked.assets?.[0]) return;
    const asset = picked.assets[0];
    setImageUri(asset.uri); setResult(null);
    if (asset.base64) { setImageBase64(asset.base64); doProcess(asset.base64, asset.mimeType ?? 'image/jpeg'); }
  }, [doProcess]);

  const takePhoto = useCallback(async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.'); return; }
    const picked = await ImagePicker.launchCameraAsync({ quality: 0.8, base64: true });
    if (picked.canceled || !picked.assets?.[0]) return;
    const asset = picked.assets[0];
    setImageUri(asset.uri); setResult(null);
    if (asset.base64) { setImageBase64(asset.base64); doProcess(asset.base64, asset.mimeType ?? 'image/jpeg'); }
  }, [doProcess]);

  const reprocess = useCallback(async () => {
    if (!imageBase64 && !imageUri) return;
    setProcessing(true); setResult(null);
    try {
      let b64 = imageBase64;
      if (!b64 && imageUri) b64 = await FileSystem.readAsStringAsync(imageUri, { encoding: FileSystem.EncodingType.Base64 });
      if (b64) await doProcess(b64, 'image/jpeg');
    } catch {
      Alert.alert('오류', '이미지 처리에 실패했습니다.'); setProcessing(false);
    }
  }, [imageBase64, imageUri, doProcess]);

  const handleSave = useCallback(async () => {
    if (!result) return;
    if (!title.trim()) { Alert.alert('제목 입력', '작품의 제목을 입력해주세요.'); return; }
    setSaving(true);
    const pageId = `custom_${Date.now()}`;
    const page: PageMeta = {
      id: pageId, title: title.trim(),
      subtitle: subtitle.trim() || '나만의 작품',
      grid: result.grid, numberColors: result.numberColors,
      theme: '자연힐링', difficulty: 'simple',
    };
    await saveCustomPage(page);
    setSaving(false);
    Alert.alert('저장 완료!', '갤러리에서 새 작품을 확인하세요.', [
      { text: '확인', onPress: () => onSaved(pageId) },
    ]);
  }, [result, title, subtitle, onSaved]);

  const previewCellSize = result ? PREVIEW_SIZE / (result.grid[0]?.length ?? 20) : 0;

  const allFilled = useMemo(() => {
    if (!result) return {};
    const filled: Record<string, boolean> = {};
    result.grid.forEach((row, r) => row.forEach((v, c) => { if (v > 0) filled[`${r}_${c}`] = true; }));
    return filled;
  }, [result]);

  const colorableCount = useMemo(() => {
    if (!result) return 0;
    let n = 0; result.grid.forEach(row => row.forEach(v => { if (v > 0) n++; }));
    return n;
  }, [result]);

  return (
    <View style={[styles.container, { paddingTop: STATUS_BAR_HEIGHT }]}>
      <SafeAreaView style={styles.safe}>

        {/* 헤더 */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.headerIconBtn}>
            <MaterialCommunityIcons name="chevron-left" size={22} color="#1E293B" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>도안 만들기</Text>
            <Text style={styles.headerSub}>이미지를 보석 도안으로 변환</Text>
          </View>
          <View style={{ width: 36 }} />
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

            {/* 이미지 소스 버튼 */}
            <View style={styles.sourceRow}>
              <TouchableOpacity style={styles.sourceBtn} onPress={pickImage}>
                <View style={styles.sourceIconWrap}>
                  <MaterialCommunityIcons name="image-multiple" size={26} color="#9333EA" />
                </View>
                <Text style={styles.sourceBtnText}>갤러리</Text>
                <Text style={styles.sourceBtnSub}>사진 선택</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.sourceBtn} onPress={takePhoto}>
                <View style={styles.sourceIconWrap}>
                  <MaterialCommunityIcons name="camera" size={26} color="#9333EA" />
                </View>
                <Text style={styles.sourceBtnText}>카메라</Text>
                <Text style={styles.sourceBtnSub}>직접 촬영</Text>
              </TouchableOpacity>
            </View>

            {/* 설정 패널 */}
            <View style={styles.settingsPanel}>
              <Text style={styles.settingsTitle}>변환 설정</Text>

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>그리드 크기</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.optionRow}>
                    {GRID_OPTIONS.map(size => (
                      <TouchableOpacity
                        key={size}
                        style={[styles.optionChip, gridSize === size && styles.optionChipActive]}
                        onPress={() => setGridSize(size)}
                      >
                        <Text style={[styles.optionText, gridSize === size && styles.optionTextActive]}>
                          {size}×{size}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.divider} />

              <View style={styles.settingRow}>
                <Text style={styles.settingLabel}>색상 수</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.optionRow}>
                    {COLOR_OPTIONS.map(count => (
                      <TouchableOpacity
                        key={count}
                        style={[styles.optionChip, colorCount === count && styles.optionChipActive]}
                        onPress={() => setColorCount(count)}
                      >
                        <Text style={[styles.optionText, colorCount === count && styles.optionTextActive]}>
                          {count}색
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>

            {/* 다시 변환 버튼 */}
            {imageUri && !processing && (
              <TouchableOpacity style={styles.reprocessBtn} onPress={reprocess}>
                <MaterialCommunityIcons name="refresh" size={16} color="#9333EA" />
                <Text style={styles.reprocessText}>다시 변환하기</Text>
              </TouchableOpacity>
            )}

            {/* 처리 중 */}
            {processing && (
              <View style={styles.processingBox}>
                <ActivityIndicator size="large" color="#9333EA" />
                <Text style={styles.processingText}>이미지 변환 중...</Text>
                <Text style={styles.processingSubText}>잠시만 기다려주세요</Text>
              </View>
            )}

            {/* 미리보기 결과 */}
            {result && !processing && (
              <View style={styles.previewSection}>
                {/* 완성 미리보기 */}
                <View style={styles.previewCard}>
                  <Text style={styles.previewLabel}>완성 미리보기</Text>
                  <View style={styles.previewGrid}>
                    <PixelGrid
                      grid={result.grid}
                      numberColors={result.numberColors}
                      filledCells={allFilled}
                      cellSize={previewCellSize}
                    />
                  </View>
                </View>

                {/* 색상 팔레트 */}
                <View style={styles.paletteCard}>
                  <Text style={styles.paletteCardTitle}>사용 색상</Text>
                  <View style={styles.paletteRow}>
                    {Object.entries(result.numberColors).map(([num, color]) => (
                      <View key={num} style={styles.paletteItem}>
                        <View style={[styles.paletteSwatch, { backgroundColor: color }]} />
                        <Text style={styles.paletteNum}>{num}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.statsText}>
                    {result.grid.length}×{result.grid[0]?.length ?? 0} &nbsp;·&nbsp;
                    {Object.keys(result.numberColors).length}색 &nbsp;·&nbsp;
                    {colorableCount}칸
                  </Text>
                </View>

                {/* 컬러링 화면 미리보기 */}
                <View style={styles.previewCard}>
                  <Text style={styles.previewLabel}>컬러링 미리보기</Text>
                  <View style={styles.previewGrid}>
                    <PixelGrid
                      grid={result.grid}
                      numberColors={result.numberColors}
                      filledCells={{}}
                      cellSize={previewCellSize}
                    />
                  </View>
                </View>
              </View>
            )}

            {/* 제목 입력 */}
            {result && !processing && (
              <View style={styles.inputSection}>
                <Text style={styles.inputSectionTitle}>작품 정보</Text>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>제목 <Text style={styles.required}>*</Text></Text>
                  <TextInput
                    style={styles.textInput}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="예: 귀여운 고양이"
                    placeholderTextColor="#CBD5E1"
                    maxLength={20}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>부제목</Text>
                  <TextInput
                    style={styles.textInput}
                    value={subtitle}
                    onChangeText={setSubtitle}
                    placeholder="예: 나만의 작품"
                    placeholderTextColor="#CBD5E1"
                    maxLength={30}
                  />
                </View>
              </View>
            )}

            {/* 저장 버튼 */}
            {result && !processing && (
              <TouchableOpacity
                style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving || !title.trim()}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="content-save" size={20} color="#fff" />
                    <Text style={styles.saveBtnText}>저장하기</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            <View style={{ height: 40 }} />
          </ScrollView>
        </KeyboardAvoidingView>

        <ImageProcessor ref={processorRef} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FD' },
  safe:      { flex: 1 },

  // 헤더
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  headerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle:  { color: '#1E293B', fontSize: 16, fontWeight: '800' },
  headerSub:    { color: '#94A3B8', fontSize: 11, marginTop: 1 },

  content: { padding: 20, gap: 16 },

  // 소스 버튼
  sourceRow: { flexDirection: 'row', gap: 12 },
  sourceBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sourceIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceBtnText: { color: '#1E293B', fontSize: 14, fontWeight: '700' },
  sourceBtnSub:  { color: '#94A3B8', fontSize: 11 },

  // 설정 패널
  settingsPanel: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  settingsTitle: { color: '#1E293B', fontSize: 15, fontWeight: '800' },
  settingRow:    { gap: 8 },
  settingLabel:  { color: '#64748B', fontSize: 13, fontWeight: '600' },
  divider:       { height: 1, backgroundColor: '#F1F5F9' },
  optionRow:     { flexDirection: 'row', gap: 8 },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  optionChipActive: {
    backgroundColor: '#F3E8FF',
    borderColor: '#9333EA',
  },
  optionText:       { color: '#64748B', fontSize: 13, fontWeight: '600' },
  optionTextActive: { color: '#9333EA', fontWeight: '800' },

  // 다시 변환
  reprocessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: '#F3E8FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  reprocessText: { color: '#9333EA', fontSize: 13, fontWeight: '700' },

  // 처리 중
  processingBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  processingText:    { color: '#1E293B', fontSize: 15, fontWeight: '700' },
  processingSubText: { color: '#94A3B8', fontSize: 12 },

  // 미리보기
  previewSection: { gap: 12 },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  previewLabel: { color: '#1E293B', fontSize: 14, fontWeight: '700' },
  previewGrid:  { borderRadius: 12, overflow: 'hidden', alignSelf: 'center' },

  // 팔레트 카드
  paletteCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  paletteCardTitle: { color: '#1E293B', fontSize: 14, fontWeight: '700' },
  paletteRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  paletteItem: { alignItems: 'center', gap: 4 },
  paletteSwatch: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  paletteNum: { color: '#94A3B8', fontSize: 10, fontWeight: '600' },
  statsText:  { color: '#94A3B8', fontSize: 12, fontWeight: '500' },

  // 입력
  inputSection: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  inputSectionTitle: { color: '#1E293B', fontSize: 15, fontWeight: '800' },
  inputGroup: { gap: 6 },
  inputLabel: { color: '#64748B', fontSize: 13, fontWeight: '600' },
  required:   { color: '#EF4444' },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    color: '#1E293B',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },

  // 저장 버튼
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#9333EA',
    borderRadius: 18,
    paddingVertical: 16,
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  saveBtnDisabled: { opacity: 0.4, shadowOpacity: 0 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
