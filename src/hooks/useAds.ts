import { View } from 'react-native';

// 광고 미구현 상태 — 추후 react-native-google-mobile-ads 연동 시 교체
export const BANNER_ID    = '';
export const BannerAd     = View;
export const BannerAdSize = { BANNER: 'BANNER' };

export function useInterstitialAd() {
  return { show: () => {}, loaded: false };
}

export function useRewardedAd() {
  return {
    show: (onRewarded: () => void) => { onRewarded(); },
    loaded: true,
  };
}
