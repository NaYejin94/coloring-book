import React, { useState, Component } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, StatusBar, ScrollView, ActivityIndicator } from 'react-native';
import { SettingsProvider } from './src/hooks/useSettings';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import ColoringScreen from './src/screens/ColoringScreen';
import MyRoomScreen from './src/screens/MyRoomScreen';
import ImageConverterScreen from './src/screens/ImageConverterScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PointsScreen from './src/screens/PointsScreen';
import CanvasMapScreen from './src/screens/CanvasMapScreen';
import TileColoringScreen from './src/screens/TileColoringScreen';
import { CANVASES } from './src/canvases';
import { CanvasMeta } from './src/types';

class ErrorBoundary extends Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      const err = this.state.error as Error;
      return (
        <ScrollView style={{ flex: 1, backgroundColor: '#000', padding: 20, paddingTop: 60 }}>
          <Text style={{ color: '#ff4444', fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>
            앱 오류 발생
          </Text>
          <Text style={{ color: '#fff', fontSize: 13, marginBottom: 8 }}>
            {err.message}
          </Text>
          <Text style={{ color: '#aaa', fontSize: 11 }}>
            {err.stack}
          </Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

type Tab = 'home' | 'points' | 'myroom' | 'my';
type Overlay =
  | { name: 'coloring'; pageId: string }
  | { name: 'converter' }
  | { name: 'canvas-map'; canvasId: string }
  | { name: 'tile-coloring'; canvasId: string; tileIndex: number; resolvedCanvas: CanvasMeta };

export const NAV_H = Platform.OS === 'ios' ? 112 : 96;

export default function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </ErrorBoundary>
  );
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [canvasLoading, setCanvasLoading] = useState(false);

  if (overlay?.name === 'coloring') {
    return (
      <View style={{ flex: 1 }}>
        <ColoringScreen
          pageId={overlay.pageId}
          onBack={() => { setRefreshKey(k => k + 1); setOverlay(null); }}
          onReady={() => setCanvasLoading(false)}
        />
        {canvasLoading && <LoadingOverlay />}
      </View>
    );
  }
  if (overlay?.name === 'converter') {
    return (
      <ImageConverterScreen
        onBack={() => { setRefreshKey(k => k + 1); setOverlay(null); }}
        onSaved={(pageId) => { setRefreshKey(k => k + 1); setOverlay({ name: 'coloring', pageId }); }}
      />
    );
  }
  if (overlay?.name === 'canvas-map') {
    const canvas = CANVASES.find(c => c.id === overlay.canvasId);
    if (canvas) return (
      <View style={{ flex: 1 }}>
        <CanvasMapScreen
          canvas={canvas}
          refreshKey={refreshKey}
          onBack={() => { setRefreshKey(k => k + 1); setOverlay(null); }}
          onSelectTile={(tileIndex, resolvedCanvas) => {
            setCanvasLoading(true);
            setOverlay({ name: 'tile-coloring', canvasId: overlay.canvasId, tileIndex, resolvedCanvas });
          }}
          onReady={() => setCanvasLoading(false)}
        />
        {canvasLoading && <LoadingOverlay />}
      </View>
    );
  }
  if (overlay?.name === 'tile-coloring') {
    const canvas = overlay.resolvedCanvas ?? CANVASES.find(c => c.id === overlay.canvasId);
    if (canvas) return (
      <View style={{ flex: 1 }}>
        <TileColoringScreen
          canvas={canvas}
          tileIndex={overlay.tileIndex}
          onBack={() => {
            setCanvasLoading(true);
            setOverlay({ name: 'canvas-map', canvasId: overlay.canvasId });
          }}
          onReady={() => setCanvasLoading(false)}
        />
        {canvasLoading && <LoadingOverlay />}
      </View>
    );
  }

  const goColoring = (pageId: string) => {
    setCanvasLoading(true);
    setOverlay({ name: 'coloring', pageId });
  };
  const goCanvas   = (canvasId: string) => {
    setCanvasLoading(true);
    setOverlay({ name: 'canvas-map', canvasId });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F8F9FD' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FD" />
      {activeTab === 'home'   && <HomeScreen onSelectPage={goColoring} onSelectCanvas={goCanvas} refreshKey={refreshKey} navHeight={NAV_H} />}
      {activeTab === 'points' && <PointsScreen navHeight={NAV_H} />}
      {activeTab === 'myroom' && <MyRoomScreen onSelectPage={goColoring} navHeight={NAV_H} />}
      {activeTab === 'my'     && <SettingsScreen onResetDone={() => setRefreshKey(k => k + 1)} navHeight={NAV_H} />}
      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onFABPress={() => setOverlay({ name: 'converter' })}
      />
    </View>
  );
}

function LoadingOverlay() {
  return (
    <View style={{
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(15,23,42,0.7)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999,
    }}>
      <ActivityIndicator size="large" color="#A78BFA" />
      <Text style={{ color: '#fff', marginTop: 12, fontSize: 14, fontWeight: '600' }}>
        불러오는 중...
      </Text>
    </View>
  );
}

function BottomNav({
  activeTab, onTabPress, onFABPress,
}: {
  activeTab: Tab;
  onTabPress: (t: Tab) => void;
  onFABPress: () => void;
}) {
  return (
    <View style={navStyles.outerWrap} pointerEvents="box-none">
      <View style={navStyles.fabWrap}>
        <TouchableOpacity style={navStyles.fab} onPress={onFABPress} activeOpacity={0.85}>
          <MaterialCommunityIcons name="plus" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
      <View style={navStyles.pill}>
        <TabItem icon="home-outline" activeIcon="home" label="홈"
          active={activeTab === 'home'} onPress={() => onTabPress('home')} />
        <TabItem icon="gift-outline" activeIcon="gift" label="교환소"
          active={activeTab === 'points'} onPress={() => onTabPress('points')} />
        <View style={{ width: 56 }} />
        <TabItem icon="heart-outline" activeIcon="heart" label="컬렉션"
          active={activeTab === 'myroom'} onPress={() => onTabPress('myroom')} />
        <TabItem icon="account-outline" activeIcon="account" label="마이"
          active={activeTab === 'my'} onPress={() => onTabPress('my')} />
      </View>
    </View>
  );
}

function TabItem({
  icon, activeIcon, label, active, onPress,
}: {
  icon: string; activeIcon: string; label: string; active: boolean; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={navStyles.tabBtn} onPress={onPress} activeOpacity={0.7}>
      <MaterialCommunityIcons
        name={(active ? activeIcon : icon) as any}
        size={22}
        color={active ? '#9333EA' : '#CBD5E1'}
      />
      <Text style={[navStyles.tabLabel, active && navStyles.tabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const NAV_BOTTOM = Platform.OS === 'ios' ? 28 : 16;

const navStyles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    bottom: NAV_BOTTOM,
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  fabWrap: { zIndex: 10, marginBottom: -10 },
  fab: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: '#0F172A',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25, shadowRadius: 16,
    elevation: 10, borderWidth: 4, borderColor: '#fff',
  },
  pill: {
    width: '100%', flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 32, paddingHorizontal: 20, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.08, shadowRadius: 40, elevation: 16,
  },
  tabBtn: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    gap: 3, paddingVertical: 2,
  },
  tabLabel: { fontSize: 10, color: '#CBD5E1', fontWeight: '600' },
  tabLabelActive: { color: '#9333EA', fontWeight: '800' },
});
