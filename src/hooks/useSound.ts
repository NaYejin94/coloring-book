/**
 * useSound — ASMR 크리스탈 사운드 훅
 * 보석을 터치할 때 "차락!", "톡!" 같은 유리/보석 충돌음 생성.
 * 외부 사운드 파일 불필요.
 */
import { useEffect, useRef, useCallback } from 'react';
import { useSettings } from './useSettings';

import { Audio } from 'expo-av';
const AudioLib = Audio;

/* ──────────────────────────────────────
   WAV 생성 유틸리티
────────────────────────────────────── */
const SAMPLE_RATE = 22050;

function le(n: number, bytes: number): number[] {
  return Array.from({ length: bytes }, (_, i) => (n >> (i * 8)) & 0xff);
}

function wavHeader(numSamples: number): number[] {
  const dataSize = numSamples * 2;
  const cc = (s: string) => [...s].map(c => c.charCodeAt(0));
  return [
    ...cc('RIFF'), ...le(36 + dataSize, 4),
    ...cc('WAVE'),
    ...cc('fmt '), ...le(16, 4),
    ...le(1, 2),
    ...le(1, 2),
    ...le(SAMPLE_RATE, 4),
    ...le(SAMPLE_RATE * 2, 4),
    ...le(2, 2),
    ...le(16, 2),
    ...cc('data'), ...le(dataSize, 4),
  ];
}

function toBase64(bytes: number[]): string {
  let binary = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.slice(i, i + chunk));
  }
  return btoa(binary);
}

/**
 * 라인스톤 배치 사운드 — 부드러운 "퉁" ASMR
 * - 날카로운 충격 없이 둥글고 따뜻한 톤
 * - 천천히 감쇠하는 소프트 클릭
 */
function generateCrystalPingWav(freq: number, dur = 0.14, volume = 0.28): string {
  const n = Math.floor(SAMPLE_RATE * dur);
  const bytes = wavHeader(n);
  let seed = freq * 1000;
  const rand = () => { seed = (seed * 16807 + 0) % 2147483647; return seed / 2147483647 * 2 - 1; };

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;

    // 1. 아주 부드러운 임팩트 (1.5ms) — 날카롭지 않게
    const impact = t < 0.0015
      ? rand() * Math.exp(-t * 700) * 0.22
      : 0;

    // 2. 따뜻한 낮은 공명 — 레진 보석 무게감
    const bodyEnv = Math.min(t * 300, 1) * Math.exp(-t * 45);
    const body = bodyEnv * 0.35 * (
      Math.sin(2 * Math.PI * 160 * t) +
      0.25 * Math.sin(2 * Math.PI * 240 * t)
    );

    // 3. 부드러운 상단 클릭 톤 (천천히 어택)
    const clickEnv = Math.min(t * 200, 1) * Math.exp(-t * 75);
    const click = clickEnv * 0.25 * (
      Math.sin(2 * Math.PI * freq * t) +
      0.12 * Math.sin(2 * Math.PI * freq * 2.005 * t)
    );

    const v = volume * (impact + body + click);
    const s = Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
    bytes.push(s & 0xff, (s >> 8) & 0xff);
  }
  return `data:audio/wav;base64,${toBase64(bytes)}`;
}


/**
 * 완성 사운드 — 부드러운 글리산도 + 따뜻한 코드 서스테인
 * 날카로운 어택 없이 천천히 페이드인되는 음표들
 */
function generateCompleteWav(): string {
  const freqs = [523, 659, 784, 1047]; // C5 E5 G5 C6
  const noteDur = 0.22;
  const chordDur = 0.65;
  const totalDur = noteDur * freqs.length + chordDur;
  const n = Math.floor(SAMPLE_RATE * totalDur);
  const bytes = wavHeader(n);

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;

    if (t < noteDur * freqs.length) {
      const noteIdx = Math.min(Math.floor(t / noteDur), freqs.length - 1);
      const noteT   = t - noteIdx * noteDur;
      const freq    = freqs[noteIdx];
      // 부드러운 어택 (빠른 공격 없이 천천히)
      const env = Math.min(noteT * 120, 1) * Math.exp(-noteT * 9);
      v = env * 0.30 * (
        Math.sin(2 * Math.PI * freq * t) +
        0.18 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.06 * Math.sin(2 * Math.PI * freq * 3 * t)
      );
    } else {
      // 따뜻한 코드 서스테인 — 천천히 페이드아웃
      const chordT = t - noteDur * freqs.length;
      const env    = Math.min(chordT * 8, 1) * Math.exp(-chordT * 3);
      v = env * 0.22 * freqs.reduce((sum, freq) =>
        sum + Math.sin(2 * Math.PI * freq * t) / freqs.length, 0
      );
    }

    const s = Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
    bytes.push(s & 0xff, (s >> 8) & 0xff);
  }
  return `data:audio/wav;base64,${toBase64(bytes)}`;
}

/**
 * 색상 선택 클릭음 — 짧고 높은 유리 클릭
 */
function generateSelectClickWav(): string {
  const freq = 1200;
  const dur = 0.05;
  const n = Math.floor(SAMPLE_RATE * dur);
  const bytes = wavHeader(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 80);
    const v = env * 0.3 * (
      Math.sin(2 * Math.PI * freq * t) +
      0.3 * Math.sin(2 * Math.PI * freq * 2.02 * t)
    );
    const s = Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
    bytes.push(s & 0xff, (s >> 8) & 0xff);
  }
  return `data:audio/wav;base64,${toBase64(bytes)}`;
}

/* ──────────────────────────────────────
   색상 번호 → 음표 주파수 (C4 ~ D5 펜타토닉)
────────────────────────────────────── */
const NOTE_FREQ: Record<number, number> = {
  1: 261,  // C4
  2: 330,  // E4
  3: 392,  // G4
  4: 440,  // A4
  5: 523,  // C5
  6: 294,  // D4
  7: 349,  // F4
  8: 494,  // B4
  9: 587,  // D5
};

/* ──────────────────────────────────────
   훅
────────────────────────────────────── */
export function useSound() {
  const { settings } = useSettings();
  const soundsRef   = useRef<Record<number, any>>({});
  const completeRef = useRef<any>(null);
  const selectRef   = useRef<any>(null);
  const bgRef       = useRef<any>(null);
  const readyRef    = useRef(false);

  useEffect(() => {
    if (!AudioLib) return;
    let cancelled = false;

    const init = async () => {
      try {
        await AudioLib.setAudioModeAsync({ playsInSilentModeIOS: true });

        // WAV 생성 + 로드를 짧은 지연으로 분산 (메모리 크래시 방지)
        await new Promise(r => setTimeout(r, 300));

        // 각 색상 번호 크리스탈 사운드 로드
        const entries = Object.entries(NOTE_FREQ) as [string, number][];
        for (const [numStr, freq] of entries) {
          if (cancelled) return;
          await new Promise(r => setTimeout(r, 30)); // 30ms 간격으로 분산
          const uri = generateCrystalPingWav(freq);
          const { sound } = await AudioLib.Sound.createAsync({ uri });
          soundsRef.current[Number(numStr)] = sound;
        }

        // 완성 아르페지오 로드
        if (!cancelled) {
          await new Promise(r => setTimeout(r, 30));
          const { sound } = await AudioLib.Sound.createAsync({ uri: generateCompleteWav() });
          completeRef.current = sound;
        }

        // 선택 클릭음 로드
        if (!cancelled) {
          await new Promise(r => setTimeout(r, 30));
          const { sound } = await AudioLib.Sound.createAsync({ uri: generateSelectClickWav() });
          selectRef.current = sound;
        }

        // 배경음 로드 (MP3 파일, 루프)
        if (!cancelled) {
          await new Promise(r => setTimeout(r, 50));
          const { sound: bgSound } = await AudioLib.Sound.createAsync(
            // eslint-disable-next-line @typescript-eslint/no-var-requires
            require('../../assets/sounds/Starlight_Garden.mp3'),
            { isLooping: true, volume: 0.28 },
          );
          bgRef.current = bgSound;
          readyRef.current = true;
        }
      } catch {
        // expo-av 미설치 또는 오류 시 무음 동작
      }
    };

    init();
    return () => {
      cancelled = true;
      Object.values(soundsRef.current).forEach(s => s?.unloadAsync?.());
      completeRef.current?.unloadAsync?.();
      selectRef.current?.unloadAsync?.();
      bgRef.current?.stopAsync?.().catch(() => {});
      bgRef.current?.unloadAsync?.();
      soundsRef.current = {};
      readyRef.current  = false;
    };
  }, []);

  /** 크리스탈 보석 터치 사운드 */
  const playTap = useCallback(async (colorNum: number) => {
    if (!settings.soundEnabled || !readyRef.current) return;
    try {
      const s = soundsRef.current[colorNum] ?? soundsRef.current[1];
      if (!s) return;
      await s.setPositionAsync(0);
      await s.playAsync();
    } catch {}
  }, [settings.soundEnabled]);

  /** 완성 아르페지오 */
  const playComplete = useCallback(async () => {
    if (!settings.soundEnabled || !readyRef.current) return;
    try {
      const s = completeRef.current;
      if (!s) return;
      await s.setPositionAsync(0);
      await s.playAsync();
    } catch {}
  }, [settings.soundEnabled]);

  /** 색상 선택 클릭음 */
  const playSelect = useCallback(async () => {
    if (!settings.soundEnabled || !readyRef.current) return;
    try {
      const s = selectRef.current;
      if (!s) return;
      await s.setPositionAsync(0);
      await s.playAsync();
    } catch {}
  }, [settings.soundEnabled]);

  /** 배경음 시작 */
  const playBgMusic = useCallback(async () => {
    if (!settings.soundEnabled) return;
    try {
      const s = bgRef.current;
      if (!s) return;
      await s.setPositionAsync(0);
      await s.playAsync();
    } catch {}
  }, [settings.soundEnabled]);

  /** 배경음 정지 */
  const stopBgMusic = useCallback(async () => {
    try { await bgRef.current?.stopAsync(); } catch {}
  }, []);

  return { playTap, playComplete, playSelect, playBgMusic, stopBgMusic };
}
