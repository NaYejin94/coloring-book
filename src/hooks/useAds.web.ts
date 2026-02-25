import React from 'react';

export const BANNER_ID    = '';
export const BannerAdSize = { BANNER: 'BANNER' };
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
