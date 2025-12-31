import { Tabs } from 'expo-router';
import React from 'react';
import { Image, View, Platform } from 'react-native';
import { HapticTab } from '@/components/haptic-tab';
import { useColorScheme } from '@/hooks/use-color-scheme';

// --- ÖZEL İKON BİLEŞENİ (GÜNCELLENDİ) ---
const CustomTabIcon = ({ focused, icon, activeIcon, activeBgColor }: any) => {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: 50,
        height: 50,
        borderRadius: 16,
        // Seçiliyse rengi ver, değilse şeffaf
        backgroundColor: focused ? activeBgColor : 'transparent',

        // --- YENİ EKLENEN KISIM: GÖLGE EFEKTİ ---
        // Sadece 'focused' (seçili) ise bu stilleri uygula:
        ...(focused ? {
            // iOS için gölge ayarları (Renkli bir parlama efekti verir)
            shadowColor: activeBgColor, // Gölge rengi kutu rengiyle aynı olsun
            shadowOffset: { width: 0, height: 4 }, // Gölgeyi biraz aşağı kaydır
            shadowOpacity: 0.3, // Gölgenin koyuluğu (0.0 - 1.0 arası)
            shadowRadius: 8, // Gölgenin ne kadar yayılacağı (bulanıklık)

            // Android için yükseklik (elevation)
            elevation: 5,
        } : {}),
        // -----------------------------------------
      }}
    >
      <Image
        source={focused ? activeIcon : icon}
        style={{
          width: 28,
          height: 28,
        }}
      />
    </View>
  );
};

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarHideOnKeyboard: true,
        tabBarShowLabel: false,

        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
          paddingTop: 12,
        },

        tabBarStyle: {
          position: 'absolute',
          bottom: -5,
          left: 0,
          right: 0,
          height: 70,
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          borderTopWidth: 0,

          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -5 },
              shadowOpacity: 0.1,
              shadowRadius: 10,
            },
            android: {
              elevation: 10,
            },
          }),
        },
      }}>

      {/* --- ANA SAYFA --- */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Ana Sayfa',
          tabBarIcon: ({ focused }) => (
            <CustomTabIcon
              focused={focused}
              icon={require('@/assets/images/home.png')}
              activeIcon={require('@/assets/images/home2.png')}
              // Burada daha canlı bir renk kullanırsan gölge daha belirgin olur
              activeBgColor="#E8F5E9" // Biraz daha koyu bir yeşil yaptım gölge belli olsun diye
            />
          ),
        }}
      />

      {/* --- GRAFİKLER --- */}
      <Tabs.Screen
        name="charts"
        options={{
          title: 'Grafikler',
          tabBarIcon: ({ focused }) => (
            <CustomTabIcon
              focused={focused}
              icon={require('@/assets/images/charts.png')}
              activeIcon={require('@/assets/images/charts2.png')}
              activeBgColor="#E3F2FD" // Biraz daha koyu bir mavi
            />
          ),
        }}
      />

      {/* --- GEÇMİŞ --- */}
      <Tabs.Screen
        name="history"
        options={{
          title: 'Geçmiş',
          tabBarIcon: ({ focused }) => (
            <CustomTabIcon
              focused={focused}
              icon={require('@/assets/images/history.png')}
              activeIcon={require('@/assets/images/history2.png')}
              activeBgColor="#E0E0E0" // Biraz daha koyu bir gri
            />
          ),
        }}
      />

    </Tabs>
  );
}