import React, { useState } from 'react';
import { SettingsProvider } from './src/hooks/useSettings';
import HomeScreen from './src/screens/HomeScreen';
import ColoringScreen from './src/screens/ColoringScreen';
import MyRoomScreen from './src/screens/MyRoomScreen';
import ImageConverterScreen from './src/screens/ImageConverterScreen';
import SettingsScreen from './src/screens/SettingsScreen';

type Screen =
  | { name: 'home' }
  | { name: 'coloring'; pageId: string }
  | { name: 'myroom' }
  | { name: 'converter' }
  | { name: 'settings' };

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

function AppContent() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [refreshKey, setRefreshKey] = useState(0);

  if (screen.name === 'coloring') {
    return (
      <ColoringScreen
        pageId={screen.pageId}
        onBack={() => {
          setRefreshKey(k => k + 1);
          setScreen({ name: 'home' });
        }}
      />
    );
  }

  if (screen.name === 'myroom') {
    return (
      <MyRoomScreen
        onBack={() => setScreen({ name: 'home' })}
        onSelectPage={(pageId) => setScreen({ name: 'coloring', pageId })}
      />
    );
  }

  if (screen.name === 'converter') {
    return (
      <ImageConverterScreen
        onBack={() => {
          setRefreshKey(k => k + 1);
          setScreen({ name: 'home' });
        }}
        onSaved={(pageId) => {
          setRefreshKey(k => k + 1);
          setScreen({ name: 'coloring', pageId });
        }}
      />
    );
  }

  if (screen.name === 'settings') {
    return (
      <SettingsScreen
        onBack={() => setScreen({ name: 'home' })}
        onResetDone={() => setRefreshKey(k => k + 1)}
      />
    );
  }

  return (
    <HomeScreen
      onSelectPage={(pageId) => setScreen({ name: 'coloring', pageId })}
      onGoToMyRoom={() => setScreen({ name: 'myroom' })}
      onGoToConverter={() => setScreen({ name: 'converter' })}
      onGoToSettings={() => setScreen({ name: 'settings' })}
      refreshKey={refreshKey}
    />
  );
}
