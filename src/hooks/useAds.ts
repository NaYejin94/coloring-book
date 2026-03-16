import React, { useEffect, useState, useRef } from 'react';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// ── 테스트/실제 ID 스위치 ──────────────────────────────────
const IS_TEST = false;

// 실제 광고 ID
const REAL_BANNER_ID       = 'ca-app-pub-7044179546270679/8626409836';
const REAL_INTERSTITIAL_ID = 'ca-app-pub-7044179546270679/2036621189';
const REAL_REWARDED_ID     = 'ca-app-pub-7044179546270679/8745829333';

// Google 공식 테스트 ID
const TEST_BANNER_ID     = 'ca-app-pub-3940256099942544/6300978111';
const TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';
const TEST_REWARDED_ID   = 'ca-app-pub-3940256099942544/5224354917';

// Expo Go 또는 웹 환경 감지
const isExpoGo = Constants.appOwnership === 'expo';
const isWeb    = Platform.OS === 'web';
const useMock  = isExpoGo || isWeb;

export const BANNER_ID = IS_TEST ? TEST_BANNER_ID : REAL_BANNER_ID;

// ── BannerAdSize ─────────────────────────────────────────
export const BannerAdSize = {
  BANNER:         'BANNER',
  LARGE_BANNER:   'LARGE_BANNER',
  MEDIUM_RECTANGLE: 'MEDIUM_RECTANGLE',
} as const;

// ── BannerAd 컴포넌트 ─────────────────────────────────────
let NativeBannerAd: any = null;
let NativeBannerAdSize: any = null;
if (!useMock) {
  try {
    const ads = require('react-native-google-mobile-ads');
    NativeBannerAd     = ads.BannerAd;
    NativeBannerAdSize = ads.BannerAdSize;
  } catch {}
}

export function BannerAd({ unitId, size }: { unitId: string; size: string }) {
  if (useMock || !NativeBannerAd) return null;
  return React.createElement(NativeBannerAd, {
    unitId,
    size: NativeBannerAdSize?.[size] ?? size,
    requestOptions: { requestNonPersonalizedAdsOnly: false },
  });
}

// ── 전면 광고 ─────────────────────────────────────────────
export function useInterstitialAd() {
  const adRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (useMock) return;
    let ad: any;
    try {
      const { InterstitialAd, AdEventType } =
        require('react-native-google-mobile-ads');
      const unitId = IS_TEST ? TEST_INTERSTITIAL_ID : REAL_INTERSTITIAL_ID;
      ad = InterstitialAd.createForAdRequest(unitId, {
        requestNonPersonalizedAdsOnly: false,
      });
      const unsubLoad  = ad.addAdEventListener(AdEventType.LOADED,  () => setLoaded(true));
      const unsubClose = ad.addAdEventListener(AdEventType.CLOSED,  () => {
        setLoaded(false);
        ad.load();
      });
      const unsubError = ad.addAdEventListener(AdEventType.ERROR,   () => {
        setLoaded(false);
        setTimeout(() => ad.load(), 30_000);
      });
      ad.load();
      adRef.current = ad;
      return () => { unsubLoad(); unsubClose(); unsubError(); };
    } catch {}
  }, []);

  const show = () => {
    if (useMock) return;
    if (adRef.current && loaded) {
      adRef.current.show();
    }
  };

  return { show, loaded };
}

// ── 보상형 광고 ───────────────────────────────────────────
export function useRewardedAd() {
  const adRef = useRef<any>(null);
  const [loaded, setLoaded] = useState(false);
  const callbackRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (useMock) return;
    let ad: any;
    try {
      const { RewardedAd, RewardedAdEventType } =
        require('react-native-google-mobile-ads');
      const unitId = IS_TEST ? TEST_REWARDED_ID : REAL_REWARDED_ID;
      ad = RewardedAd.createForAdRequest(unitId, {
        requestNonPersonalizedAdsOnly: false,
      });
      const unsubLoad   = ad.addAdEventListener(RewardedAdEventType.LOADED,  () => setLoaded(true));
      const unsubReward = ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
        callbackRef.current?.();
        callbackRef.current = null;
      });
      const unsubClose  = ad.addAdEventListener('closed', () => {
        setLoaded(false);
        ad.load();
      });
      const unsubError  = ad.addAdEventListener('error', () => {
        setLoaded(false);
        setTimeout(() => ad.load(), 30_000);
      });
      ad.load();
      adRef.current = ad;
      return () => { unsubLoad(); unsubReward(); unsubClose(); unsubError(); };
    } catch {}
  }, []);

  const show = (onRewarded: () => void) => {
    if (useMock) { onRewarded(); return; }
    if (adRef.current && loaded) {
      callbackRef.current = onRewarded;
      adRef.current.show();
    } else {
      // 광고 미로드 시 바로 보상 (UX 보호)
      onRewarded();
    }
  };

  return { show, loaded };
}
