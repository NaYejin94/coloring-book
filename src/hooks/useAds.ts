import { useState, useEffect } from 'react';
import {
  InterstitialAd,
  AdEventType,
  TestIds,
  BannerAd,
  BannerAdSize,
} from 'react-native-google-mobile-ads';

const IS_TEST = true;

const INTERSTITIAL_ID = IS_TEST
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';

export const BANNER_ID = IS_TEST
  ? TestIds.BANNER
  : 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX';

export { BannerAd, BannerAdSize };

export function useInterstitialAd() {
  const [loaded, setLoaded] = useState(false);
  const [interstitial] = useState(() =>
    InterstitialAd.createForAdRequest(INTERSTITIAL_ID)
  );

  useEffect(() => {
    const unsubLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      setLoaded(true);
    });
    const unsubClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      setLoaded(false);
      interstitial.load();
    });
    interstitial.load();
    return () => {
      unsubLoaded();
      unsubClosed();
    };
  }, []);

  const show = () => {
    if (loaded) {
      interstitial.show();
    }
  };

  return { show, loaded };
}
