/**
 * postinstall.js
 * react-native-google-mobile-ads 16.x + React Native 0.81 호환성 패치
 *
 * 문제: RN 0.81에서 codegen이 NativeAppModuleSpec.java를 생성하지 못해
 *       Gradle 빌드 시 "Cannot access NativeAppModuleSpec" 에러 발생
 * 해결: ReactContextBaseJavaModule을 상속하는 스텁 파일을 직접 생성
 */

const fs = require('fs');
const path = require('path');

const STUB_PATH = path.join(
  __dirname,
  '../node_modules/react-native-google-mobile-ads/android/src/main/java/io/invertase/googlemobileads/NativeAppModuleSpec.java',
);

const STUB_CONTENT = `package io.invertase.googlemobileads;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReadableMap;

/**
 * Compatibility stub for React Native 0.81+
 * Replaces the codegen-generated NativeAppModuleSpec that is inaccessible at compile time.
 */
public abstract class NativeAppModuleSpec extends ReactContextBaseJavaModule {
  public static final String NAME = "RNAppModule";

  public NativeAppModuleSpec(ReactApplicationContext reactContext) {
    super(reactContext);
  }

  @Override
  public String getName() {
    return NAME;
  }

  public abstract void initializeApp(ReadableMap options, ReadableMap appConfig, Promise promise);
  public abstract void setAutomaticDataCollectionEnabled(String appName, boolean enabled);
  public abstract void deleteApp(String appName, Promise promise);
  public abstract void eventsNotifyReady(boolean ready);
  public abstract void eventsGetListeners(Promise promise);
  public abstract void eventsPing(String eventName, ReadableMap eventBody, Promise promise);
  public abstract void eventsAddListener(String eventName);
  public abstract void eventsRemoveListener(String eventName, boolean all);
  public abstract void addListener(String eventName);
  public abstract void removeListeners(double count);
  public abstract void metaGetAll(Promise promise);
  public abstract void jsonGetAll(Promise promise);
  public abstract void preferencesSetBool(String key, boolean value, Promise promise);
  public abstract void preferencesSetString(String key, String value, Promise promise);
  public abstract void preferencesGetAll(Promise promise);
  public abstract void preferencesClearAll(Promise promise);
}
`;

const dir = path.dirname(STUB_PATH);
if (!fs.existsSync(dir)) {
  console.log('⚠️  react-native-google-mobile-ads not found, skipping patch.');
  process.exit(0);
}

fs.writeFileSync(STUB_PATH, STUB_CONTENT, 'utf-8');
console.log('✅ NativeAppModuleSpec.java stub created (RN 0.81 compatibility patch)');
