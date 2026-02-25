import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

export async function shareArtwork(
  viewRef: React.RefObject<any>,
  title: string,
): Promise<boolean> {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) return false;

    const uri = await captureRef(viewRef, {
      format: 'png',
      quality: 1.0,
      result: 'tmpfile',
    });

    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: `보석 컬러링 - ${title}`,
      UTI: 'public.png',
    });
    return true;
  } catch {
    return false;
  }
}
