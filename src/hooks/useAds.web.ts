import { View } from 'react-native';

export const BANNER_ID = 'test';
export const BannerAdSize = { BANNER: 'BANNER' };
export const BannerAd = View;

export function useInterstitialAd() {
  return { show: () => {}, loaded: false };
}

export function useRewardedAd() {
  return {
    show: (onRewarded: () => void) => { onRewarded(); },
    loaded: true,
  };
}
