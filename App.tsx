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

type Tab = 'home' | 'points' | 'myroom' | 'my';
type Overlay =
  | { name: 'coloring'; pageId: string }
  | { name: 'converter' };

// Bottom nav 총 높이 (bar 66 + iOS 하단 여백 26)
export const NAV_H = Platform.OS === 'ios' ? 92 : 66;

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

  // 오버레이 화면 (하단 탭 없음)
  if (overlay?.name === 'coloring') {
    return (
      <ColoringScreen
        pageId={overlay.pageId}
        onBack={() => {
          setRefreshKey(k => k + 1);
          setOverlay(null);
        }}
      />
    );
  }

  if (overlay?.name === 'converter') {
    return (
      <ImageConverterScreen
        onBack={() => {
          setRefreshKey(k => k + 1);
          setOverlay(null);
        }}
        onSaved={(pageId) => {
          setRefreshKey(k => k + 1);
          setOverlay({ name: 'coloring', pageId });
        }}
      />
    );
  }

  const goColoring = (pageId: string) => setOverlay({ name: 'coloring', pageId });

  return (
    <View style={{ flex: 1, backgroundColor: '#F8F9FD' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {/* 탭 컨텐츠 */}
      <View style={{ flex: 1 }}>
        {activeTab === 'home' && (
          <HomeScreen
            onSelectPage={goColoring}
            refreshKey={refreshKey}
            navHeight={NAV_H}
          />
        )}
        {activeTab === 'points' && <PointsScreen navHeight={NAV_H} />}
        {activeTab === 'myroom' && (
          <MyRoomScreen
            onSelectPage={goColoring}
            navHeight={NAV_H}
          />
        )}
        {activeTab === 'my' && (
          <SettingsScreen
            onResetDone={() => setRefreshKey(k => k + 1)}
            navHeight={NAV_H}
          />
        )}
      </View>

      {/* 하단 탭 바 */}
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
    <View style={navStyles.wrap}>
      <View style={navStyles.bar}>
        <TabItem
          icon="home-outline" activeIcon="home"
          label="홈" active={activeTab === 'home'}
          onPress={() => onTabPress('home')}
        />
        <TabItem
          icon="gift-outline" activeIcon="gift"
          label="교환소" active={activeTab === 'points'}
          onPress={() => onTabPress('points')}
        />
        <TouchableOpacity style={navStyles.fab} onPress={onFABPress} activeOpacity={0.85}>
          <MaterialCommunityIcons name="plus" size={28} color="#fff" />
        </TouchableOpacity>
        <TabItem
          icon="image-frame" activeIcon="image-frame"
          label="컬렉션" active={activeTab === 'myroom'}
          onPress={() => onTabPress('myroom')}
        />
        <TabItem
          icon="cog-outline" activeIcon="cog"
          label="설정" active={activeTab === 'my'}
          onPress={() => onTabPress('my')}
        />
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
        size={24}
        color={active ? '#D946EF' : '#94A3B8'}
      />
      <Text style={[navStyles.tabLabel, active && navStyles.tabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const navStyles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.06)',
    paddingBottom: Platform.OS === 'ios' ? 26 : 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 66,
    paddingHorizontal: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
  },
  tabLabel: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#D946EF',
    fontWeight: '700',
  },
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#D946EF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D946EF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 10,
    marginHorizontal: 6,
    marginBottom: 4,
  },
});
