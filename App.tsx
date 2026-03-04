import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, StatusBar } from 'react-native';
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

type Tab = 'home' | 'points' | 'myroom' | 'my';
type Overlay =
  | { name: 'coloring'; pageId: string }
  | { name: 'converter' }
  | { name: 'canvas-map'; canvasId: string }
  | { name: 'tile-coloring'; canvasId: string; tileIndex: number };

// 콘텐츠가 탭바에 가리지 않도록 필요한 하단 패딩
export const NAV_H = Platform.OS === 'ios' ? 112 : 96;

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // 오버레이 화면 (탭바 없음)
  if (overlay?.name === 'coloring') {
    return (
      <ColoringScreen
        pageId={overlay.pageId}
        onBack={() => { setRefreshKey(k => k + 1); setOverlay(null); }}
      />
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
      <CanvasMapScreen
        canvas={canvas}
        refreshKey={refreshKey}
        onBack={() => { setRefreshKey(k => k + 1); setOverlay(null); }}
        onSelectTile={tileIndex =>
          setOverlay({ name: 'tile-coloring', canvasId: overlay.canvasId, tileIndex })
        }
      />
    );
  }
  if (overlay?.name === 'tile-coloring') {
    const canvas = CANVASES.find(c => c.id === overlay.canvasId);
    if (canvas) return (
      <TileColoringScreen
        canvas={canvas}
        tileIndex={overlay.tileIndex}
        onBack={() =>
          setOverlay({ name: 'canvas-map', canvasId: overlay.canvasId })
        }
      />
    );
  }

  const goColoring = (pageId: string) => setOverlay({ name: 'coloring', pageId });
  const goCanvas   = (canvasId: string) => setOverlay({ name: 'canvas-map', canvasId });

  return (
    <View style={{ flex: 1, backgroundColor: '#F8F9FD' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FD" />

      {/* 탭 컨텐츠 */}
      {activeTab === 'home'   && <HomeScreen onSelectPage={goColoring} onSelectCanvas={goCanvas} refreshKey={refreshKey} navHeight={NAV_H} />}
      {activeTab === 'points' && <PointsScreen navHeight={NAV_H} />}
      {activeTab === 'myroom' && <MyRoomScreen onSelectPage={goColoring} navHeight={NAV_H} />}
      {activeTab === 'my'     && <SettingsScreen onResetDone={() => setRefreshKey(k => k + 1)} navHeight={NAV_H} />}

      {/* 떠있는 Pill 탭바 */}
      <BottomNav
        activeTab={activeTab}
        onTabPress={setActiveTab}
        onFABPress={() => setOverlay({ name: 'converter' })}
      />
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
      {/* FAB — pill 위로 올라옴 */}
      <View style={navStyles.fabWrap}>
        <TouchableOpacity style={navStyles.fab} onPress={onFABPress} activeOpacity={0.85}>
          <MaterialCommunityIcons name="plus" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Pill 탭바 */}
      <View style={navStyles.pill}>
        <TabItem icon="home-outline" activeIcon="home" label="홈"
          active={activeTab === 'home'} onPress={() => onTabPress('home')} />
        <TabItem icon="gift-outline" activeIcon="gift" label="교환소"
          active={activeTab === 'points'} onPress={() => onTabPress('points')} />

        {/* FAB 자리 */}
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
  fabWrap: {
    zIndex: 10,
    marginBottom: -10,  // pill 위로 올라오는 효과
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 16,           // rounded-2xl
    backgroundColor: '#0F172A', // slate-900 (검정)
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 4,
    borderColor: '#fff',
  },
  pill: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 32,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.08,
    shadowRadius: 40,
    elevation: 16,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  tabLabel: {
    fontSize: 10,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#9333EA',
    fontWeight: '800',
  },
});
