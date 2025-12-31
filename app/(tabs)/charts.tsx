import React, { useState, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, ScrollView, Image } from 'react-native';
import { useUser } from '@/context/UserContext';
import { LinearGradient } from 'expo-linear-gradient';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

const screenWidth = Dimensions.get('window').width;

export default function ChartsScreen() {
  const { history, user, addFakeData, clearHistory } = useUser();

  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');

  // --- VERİLERİ HAZIRLAMA ---
  const { stepsData, waterData, combinedData, hasData } = useMemo(() => {
    if (!history || history.length === 0) {
      const emptyData = {
        labels: ["-", "-", "-", "-", "-", "-", "-"],
        datasets: [{ data: [0] }]
      };
      return { stepsData: emptyData, waterData: emptyData, combinedData: emptyData, hasData: false };
    }

    const count = range === 'weekly' ? 7 : 30;
    const filteredHistory = history.slice(0, count).reverse();

    // Etiketler
    const labels = filteredHistory.map((item, index) => {
      const d = new Date(item.date);
      const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
      if (range === 'weekly') return dateStr;
      if (index % 4 === 0) return dateStr;
      return '';
    });

    const targetStep = user?.stepGoal || 10000;
    const targetWater = user?.waterGoal || 8;

    return {
      hasData: true,
      
      // 1. Adım Verisi
      stepsData: {
        labels: labels,
        datasets: [{ data: filteredHistory.map(item => item.steps) }]
      },
      
      // 2. Su Verisi
      waterData: {
        labels: labels,
        datasets: [{ data: filteredHistory.map(item => item.water) }]
      },

      // 3. BİRLEŞİK VERİ
      combinedData: {
        labels: labels,
        datasets: [
          {
            data: filteredHistory.map(item => (item.steps / targetStep) * 100),
            color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
            strokeWidth: 2
          },
          {
            data: filteredHistory.map(item => (item.water / targetWater) * 100),
            color: (opacity = 1) => `rgba(79, 172, 254, ${opacity})`,
            strokeWidth: 2
          }
        ],
        legend: ["Adım %", "Su %"]
      }
    };
  }, [history, range, user]);

  // --- GRAFİK AYARLARI ---
  const baseChartConfig = {
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  const stepsChartConfig = {
    ...baseChartConfig,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    propsForDots: { r: "4", strokeWidth: "2", stroke: "#4CAF50" }
  };

  const waterChartConfig = {
    ...baseChartConfig,
    color: (opacity = 1) => `rgba(79, 172, 254, ${opacity})`,
    propsForDots: { r: "4", strokeWidth: "2", stroke: "#4FACFE" }
  };

  const combinedChartConfig = {
    ...baseChartConfig,
    color: (opacity = 1) => `rgba(255, 152, 0, ${opacity})`,
    propsForDots: { r: "3", strokeWidth: "1", stroke: "#ffa726" },
    decimalPlaces: 0,
  };

  return (
    <LinearGradient
      colors={['#b9fbc054', 'rgba(79, 184, 254, 0.2)']}
      style={{ flex: 1 }}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View style={styles.header}>
          <Text style={styles.title}>İstatistikler</Text>
        </View>

        {/* --- GEÇİCİ TEST ALANI BAŞLANGIÇ --- */}
        {/* Test bitince bu View'ı tamamen silebilirsin */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            <TouchableOpacity 
                onPress={addFakeData} 
                style={{ flex: 1, backgroundColor: '#FF9800', padding: 10, borderRadius: 10, alignItems: 'center' }}
            >
                <Text style={{ color: 'white', fontWeight: 'bold' }}>🧪 Test Verisi Yükle</Text>
            </TouchableOpacity>

          
        </View>
        {/* --- GEÇİCİ TEST ALANI BİTİŞ --- */}

        {/* --- YENİ MODERN FİLTRE TASARIMI --- */}
        <View style={styles.segmentContainer}>
            {/* Haftalık Butonu */}
            <TouchableOpacity 
                style={[styles.segmentButton, range === 'weekly' && styles.activeSegmentButton]} 
                onPress={() => setRange('weekly')}
            >
                <Text style={[styles.segmentText, range === 'weekly' && styles.activeSegmentText]}>
                    Haftalık
                </Text>
            </TouchableOpacity>

            {/* Aylık Butonu */}
            <TouchableOpacity 
                style={[styles.segmentButton, range === 'monthly' && styles.activeSegmentButton]} 
                onPress={() => setRange('monthly')}
            >

                <Text style={[styles.segmentText, range === 'monthly' && styles.activeSegmentText]}>
                    Aylık
                </Text>
            </TouchableOpacity>
        </View>

        {/* 1. ADIM GRAFİĞİ */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
             <View style={[styles.iconBox, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="footsteps" size={20} color="#4CAF50" />
             </View>
             <Text style={styles.chartTitle}>Adım Geçmişi</Text>
          </View>
          {hasData ? (
            <LineChart
              data={stepsData}
              width={screenWidth - 60}
              height={200}
              chartConfig={stepsChartConfig}
              bezier
              style={{ borderRadius: 16, marginTop: 10 }}
            />
          ) : (
             <View style={styles.noDataContainer}><Text style={styles.noDataText}>Veri yok.</Text></View>
          )}
        </View>

        {/* 2. SU GRAFİĞİ */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
             <View style={[styles.iconBox, { backgroundColor: '#cde9fd62' }]}>
              <Image source={require('../../assets/images/water-bottle.png')} style={{ width: 24, height: 24 }} resizeMode="contain" />
             </View>
             <Text style={styles.chartTitle}>Su Tüketim Geçmişi</Text>
          </View>
          {hasData ? (
            <LineChart
              data={waterData}
              width={screenWidth - 60}
              height={200}
              chartConfig={waterChartConfig}
              bezier
              style={{ borderRadius: 16, marginTop: 10 }}
            />
          ) : (
             <View style={styles.noDataContainer}><Text style={styles.noDataText}>Veri yok.</Text></View>
          )}
        </View>

        {/* 3. BİRLEŞİK GRAFİK */}
        <View style={[styles.chartCard, { borderColor: '#f9f9f9b9', borderWidth: 3 }]}>
          <View style={styles.chartHeader}>
             <View style={[styles.iconBox, { backgroundColor: '#e5ffe1ff' }]}>
                <Ionicons name="analytics" size={20} color="#418fe8ff" />
             </View>
             <Text style={styles.chartTitle}>Genel Hedef Başarısı (%)</Text>
          </View>
          <Text style={styles.chartSubtitle}>Adım ve Su hedeflerini ne kadar tamamladın?</Text>

          {hasData ? (
            <LineChart
              data={combinedData}
              width={screenWidth - 60}
              height={220}
              chartConfig={combinedChartConfig}
              bezier
              style={{ borderRadius: 16, marginTop: 10 }}
              fromZero={true}
              yAxisSuffix="%"
            />
          ) : (
             <View style={styles.noDataContainer}><Text style={styles.noDataText}>Veri yok.</Text></View>
          )}
        </View>

      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 10,
  },
  title: {
    fontSize: 32, // Başlığı biraz büyüttüm
    fontWeight: '800', // Daha kalın
    color: '#1a1a1a',
  },
  
  // --- YENİ SEGMENT STİLLERİ ---
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.31)', // Hafif transparan beyaz zemin
    borderRadius: 30, // Hap şekli
    padding: 5,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    height: 55, // Yükseklik
  },
  segmentButton: {
    flex: 1, // Alanı eşit paylaş
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
  },
  activeSegmentButton: {
    backgroundColor: '#7ad780b3', // Koyu Yeşil (Modern ve Profesyonel)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 3,
  },
  segmentText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#666',
  },
  activeSegmentText: {
    color: '#fff',
    fontWeight: '700',
  },

  // --- DİĞER STİLLER (Aynı kaldı) ---
  chartCard: {
    backgroundColor: '#ffffff67',
    borderRadius: 20,
    padding: 15,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 10,
    marginBottom: 5,
  },
  chartSubtitle: {
    fontSize: 12,
    color: '#666',
    alignSelf: 'flex-start',
    marginBottom: 10,
    marginLeft: 45
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#444',
  },
  noDataContainer: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  noDataText: {
    color: '#aaa',
    fontSize: 14,
  },
});