import { useState, useEffect } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

// Expo Go에서는 네이티브 AdMob 모듈이 없으므로 mock 사용
const IS_EXPO_GO = Constants.appOwnership === 'expo';
const IS_TEST = true;

let _InterstitialAd: any = null;
let _AdEventType: any = null;
let _INTERSTITIAL_ID = '';
let _BANNER_ID = 'mock';
let _BannerAd: any = View;
let _BannerAdSize: any = { BANNER: 'BANNER' };

let _RewardedAd: any = null;
let _RewardedAdEventType: any = null;
let _REWARDED_ID = '';

if (!IS_EXPO_GO) {
  const ads = require('react-native-google-mobile-ads');
  const { TestIds } = ads;
  _InterstitialAd      = ads.InterstitialAd;
  _AdEventType         = ads.AdEventType;
  _BannerAd            = ads.BannerAd;
  _BannerAdSize        = ads.BannerAdSize;
  _RewardedAd          = ads.RewardedAd;
  _RewardedAdEventType = ads.RewardedAdEventType;
  _INTERSTITIAL_ID = IS_TEST
    ? TestIds.INTERSTITIAL
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';
  _BANNER_ID = IS_TEST
    ? TestIds.BANNER
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';
  _REWARDED_ID = IS_TEST
    ? TestIds.REWARDED
    : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';
}

export const BANNER_ID   = _BANNER_ID;
export const BannerAd    = _BannerAd;
export const BannerAdSize = _BannerAdSize;

export function useInterstitialAd() {
  const [loaded, setLoaded] = useState(false);
  const [interstitial] = useState(() =>
    IS_EXPO_GO ? null : _InterstitialAd.createForAdRequest(_INTERSTITIAL_ID)
  );

  useEffect(() => {
    if (IS_EXPO_GO || !interstitial) return;

    const unsubLoaded = interstitial.addAdEventListener(_AdEventType.LOADED, () => {
      setLoaded(true);
    });
    const unsubClosed = interstitial.addAdEventListener(_AdEventType.CLOSED, () => {
      setLoaded(false);
      interstitial.load();
    });
    interstitial.load();
    return () => {
      unsubLoaded();
      unsubClosed();
    };
  }, [interstitial]);

  const show = () => {
    if (!IS_EXPO_GO && loaded && interstitial) {
      interstitial.show();
    }
  };

  return { show, loaded };
}

/** 보상형 광고. Expo Go에서는 광고 없이 즉시 onRewarded 호출 */
export function useRewardedAd() {
  const [loaded, setLoaded] = useState(false);
  const [rewarded] = useState(() =>
    IS_EXPO_GO ? null : _RewardedAd.createForAdRequest(_REWARDED_ID)
  );

  useEffect(() => {
    if (IS_EXPO_GO || !rewarded) return;

    const unsubLoaded = rewarded.addAdEventListener(_RewardedAdEventType.LOADED, () => {
      setLoaded(true);
    });
    const unsubClosed = rewarded.addAdEventListener(_RewardedAdEventType.CLOSED, () => {
      setLoaded(false);
      rewarded.load();
    });
    rewarded.load();
    return () => {
      unsubLoaded();
      unsubClosed();
    };
  }, [rewarded]);

  const show = (onRewarded: () => void) => {
    if (IS_EXPO_GO) {
      // Expo Go: 광고 없이 즉시 보상
      onRewarded();
      return;
    }
    if (loaded && rewarded) {
      rewarded.addAdEventListener(_RewardedAdEventType.EARNED_REWARD, onRewarded);
      rewarded.show();
    }
  };

  return { show, loaded: IS_EXPO_GO ? true : loaded };
}
