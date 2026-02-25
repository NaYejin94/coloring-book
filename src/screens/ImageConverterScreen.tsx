import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, TextInput, ScrollView,
  StyleSheet, Dimensions, SafeAreaView, Alert, ActivityIndicator,
  Platform, StatusBar, KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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

const GRID_OPTIONS = [20, 25, 30] as const;
const COLOR_OPTIONS = [3, 4, 5, 6, 7, 8, 9] as const;

interface Props {
  onBack: () => void;
  onSaved: (pageId: string) => void;
}

export default function ImageConverterScreen({ onBack, onSaved }: Props) {
  const processorRef = useRef<ImageProcessorRef>(null);

  const [gridSize, setGridSize] = useState<number>(20);
  const [colorCount, setColorCount] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [saving, setSaving] = useState(false);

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
    if (!perm.granted) {
      Alert.alert('권한 필요', '갤러리 접근 권한이 필요합니다.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });
    if (picked.canceled || !picked.assets?.[0]) return;

    const asset = picked.assets[0];
    setImageUri(asset.uri);
    setResult(null);
    if (asset.base64) {
      setImageBase64(asset.base64);
      doProcess(asset.base64, asset.mimeType ?? 'image/jpeg');
    }
  }, [doProcess]);

  const takePhoto = useCallback(async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.');
      return;
    }
    const picked = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      base64: true,
    });
    if (picked.canceled || !picked.assets?.[0]) return;

    const asset = picked.assets[0];
    setImageUri(asset.uri);
    setResult(null);
    if (asset.base64) {
      setImageBase64(asset.base64);
      doProcess(asset.base64, asset.mimeType ?? 'image/jpeg');
    }
  }, [doProcess]);

  const reprocess = useCallback(async () => {
    if (!imageBase64 && !imageUri) return;
    setProcessing(true);
    setResult(null);
    try {
      let b64 = imageBase64;
      if (!b64 && imageUri) {
        b64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
      }
      if (b64) {
        await doProcess(b64, 'image/jpeg');
      }
    } catch {
      Alert.alert('오류', '이미지 처리에 실패했습니다.');
      setProcessing(false);
    }
  }, [imageBase64, imageUri, doProcess]);

  const handleSave = useCallback(async () => {
    if (!result) return;
    if (!title.trim()) {
      Alert.alert('제목 입력', '작품의 제목을 입력해주세요.');
      return;
    }
    setSaving(true);
    const pageId = `custom_${Date.now()}`;
    const page: PageMeta = {
      id: pageId,
      title: title.trim(),
      subtitle: subtitle.trim() || '나만의 작품',
      grid: result.grid,
      numberColors: result.numberColors,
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
    result.grid.forEach((row, r) =>
      row.forEach((v, c) => { if (v > 0) filled[`${r}_${c}`] = true; })
    );
    return filled;
  }, [result]);

  const colorableCount = useMemo(() => {
    if (!result) return 0;
    let n = 0;
    result.grid.forEach(row => row.forEach(v => { if (v > 0) n++; }));
    return n;
  }, [result]);

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
      <SafeAreaView style={[styles.safe, { paddingTop: STATUS_BAR_HEIGHT }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.headerBtn}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="rgba(255,255,255,0.85)" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>이미지 변환</Text>
          <View style={{ width: 34 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* 이미지 소스 */}
            <View style={styles.sourceRow}>
              <TouchableOpacity style={styles.sourceBtn} onPress={pickImage}>
                <MaterialCommunityIcons name="image" size={28} color="#a78bfa" />
                <Text style={styles.sourceBtnText}>갤러리</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.sourceBtn} onPress={takePhoto}>
                <MaterialCommunityIcons name="camera" size={28} color="#a78bfa" />
                <Text style={styles.sourceBtnText}>카메라</Text>
              </TouchableOpacity>
            </View>

            {/* 설정 */}
            <View style={styles.settingsPanel}>
              <Text style={styles.settingsTitle}>설정</Text>

              <Text style={styles.settingLabel}>그리드 크기</Text>
              <View style={styles.optionRow}>
                {GRID_OPTIONS.map(size => (
                  <TouchableOpacity
                    key={size}
                    style={[styles.optionChip, gridSize === size && styles.optionChipActive]}
                    onPress={() => setGridSize(size)}
                  >
                    <Text style={[styles.optionText, gridSize === size && styles.optionTextActive]}>
                      {size}x{size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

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

            {/* 다시 변환 */}
            {imageUri && !processing && (
              <TouchableOpacity style={styles.reprocessBtn} onPress={reprocess}>
                <MaterialCommunityIcons name="refresh" size={18} color="#a78bfa" />
                <Text style={styles.reprocessText}>다시 변환</Text>
              </TouchableOpacity>
            )}

            {/* 처리 중 */}
            {processing && (
              <View style={styles.processingBox}>
                <ActivityIndicator size="large" color="#a78bfa" />
                <Text style={styles.processingText}>이미지 변환 중...</Text>
              </View>
            )}

            {/* 미리보기 */}
            {result && !processing && (
              <View style={styles.previewSection}>
                <Text style={styles.previewTitle}>완성 미리보기</Text>
                <View style={styles.previewContainer}>
                  <PixelGrid
                    grid={result.grid}
                    numberColors={result.numberColors}
                    filledCells={allFilled}
                    cellSize={previewCellSize}
                  />
                </View>

                {/* 팔레트 */}
                <View style={styles.paletteRow}>
                  {Object.entries(result.numberColors).map(([num, color]) => (
                    <View key={num} style={styles.paletteItem}>
                      <View style={[styles.paletteSwatch, { backgroundColor: color }]} />
                      <Text style={styles.paletteNum}>{num}</Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.statsText}>
                  {result.grid.length}x{result.grid[0]?.length ?? 0} | {Object.keys(result.numberColors).length}색 | {colorableCount}칸
                </Text>

                {/* 컬러링 미리보기 */}
                <Text style={styles.previewTitle}>컬러링 화면 미리보기</Text>
                <View style={styles.previewContainer}>
                  <PixelGrid
                    grid={result.grid}
                    numberColors={result.numberColors}
                    filledCells={{}}
                    cellSize={previewCellSize}
                  />
                </View>
              </View>
            )}

            {/* 제목 입력 */}
            {result && !processing && (
              <View style={styles.inputSection}>
                <Text style={styles.inputLabel}>작품 제목 *</Text>
                <TextInput
                  style={styles.textInput}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="예: 귀여운 고양이"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  maxLength={20}
                />
                <Text style={styles.inputLabel}>부제목</Text>
                <TextInput
                  style={styles.textInput}
                  value={subtitle}
                  onChangeText={setSubtitle}
                  placeholder="예: 나만의 작품"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  maxLength={30}
                />
              </View>
            )}

            {/* 저장 */}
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
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167,139,250,0.12)',
  },
  headerBtn: { padding: 6 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  content: { padding: 16, gap: 16 },

  sourceRow: { flexDirection: 'row', gap: 12 },
  sourceBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  sourceBtnText: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },

  settingsPanel: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  settingsTitle: { color: '#fff', fontSize: 16, fontWeight: '600' },
  settingLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 },
  optionRow: { flexDirection: 'row', gap: 8 },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  optionChipActive: {
    backgroundColor: 'rgba(167,139,250,0.2)',
    borderColor: '#a78bfa',
  },
  optionText: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '500' },
  optionTextActive: { color: '#a78bfa', fontWeight: '700' },

  reprocessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: 'rgba(167,139,250,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.25)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  reprocessText: { color: '#a78bfa', fontSize: 13, fontWeight: '600' },

  processingBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  processingText: { color: 'rgba(255,255,255,0.5)', fontSize: 14 },

  previewSection: { gap: 12, alignItems: 'center' },
  previewTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    alignSelf: 'flex-start',
  },
  previewContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0ede8',
  },
  paletteRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  paletteItem: { alignItems: 'center', gap: 2 },
  paletteSwatch: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  paletteNum: { color: 'rgba(255,255,255,0.5)', fontSize: 10 },
  statsText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },

  inputSection: { gap: 8 },
  inputLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  textInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    color: '#fff',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#7c3aed',
    borderRadius: 16,
    paddingVertical: 14,
  },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
