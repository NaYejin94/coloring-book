import React from 'react';

// 광고 미구현 상태 — 추후 react-native-google-mobile-ads 연동 시 교체
export const BANNER_ID    = '';
export const BannerAdSize = { BANNER: 'BANNER' };
// any props를 받아 null 반환하는 빈 컴포넌트 (View에 unknown props 넘기면 크래시)
export const BannerAd = (_props: any) => null;

export function useInterstitialAd() {
  return { show: () => {}, loaded: false };
}

export function useRewardedAd() {
  return {
    show: (onRewarded: () => void) => { onRewarded(); },
    loaded: true,
  };
}
