const { withGradleProperties } = require('@expo/config-plugins');

// Gradle 래퍼 버전을 8.13으로 고정
const withGradlePatch = (config) => {
  return withGradleProperties(config, (config) => {
    const props = config.modResults;
    // distributionUrl 항목 교체
    const idx = props.findIndex(
      (p) => p.type === 'property' && p.key === 'distributionUrl'
    );
    const newUrl =
      'https\\://services.gradle.org/distributions/gradle-8.13-bin.zip';
    if (idx >= 0) {
      props[idx].value = newUrl;
    } else {
      props.push({ type: 'property', key: 'distributionUrl', value: newUrl });
    }
    return config;
  });
};

module.exports = withGradlePatch;
