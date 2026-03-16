// EAS 빌드에서 expo prebuild 후 Gradle 버전을 안정 버전으로 패치
const fs = require('fs');
const path = 'android/gradle/wrapper/gradle-wrapper.properties';

try {
  const content = fs.readFileSync(path, 'utf8');
  const patched = content.replace(/gradle-[\d.]+?-bin/g, 'gradle-8.13-bin');
  fs.writeFileSync(path, patched);
  console.log('✓ Gradle version patched to 8.13');
  console.log('  Result:', patched.match(/distributionUrl=.+/)?.[0]);
} catch (e) {
  console.warn('patch-gradle skipped:', e.message);
}
