import React from 'react';
import { StyleSheet, View, Text, FlatList, Image, TouchableOpacity, Alert } from 'react-native';
import { useUser, HistoryRecord } from '@/context/UserContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
  // deleteHistoryItem ve clearHistory fonksiyonlarını buradan çekiyoruz
  const { history, deleteHistoryItem, clearHistory } = useUser();

  // Tarihi formatlama
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' };
    return new Date(dateString).toLocaleDateString('tr-TR', options);
  };

  // --- TEKİL SİLME İŞLEMİ ---
  const handleDeleteOne = (date: string) => {
    Alert.alert(
      "Kaydı Sil",
      "Bu güne ait veriyi silmek istediğine emin misin?",
      [
        { text: "Vazgeç", style: "cancel" },
        { 
          text: "Sil", 
          style: "destructive", 
          onPress: () => deleteHistoryItem(date) 
        }
      ]
    );
  };

  // --- TOPLU SİLME İŞLEMİ ---
  const handleClearAll = () => {
    if (history.length === 0) return; // Liste boşsa işlem yapma

    Alert.alert(
      "Tüm Geçmişi Temizle",
      "Bütün geçmiş kayıtların kalıcı olarak silinecek. Emin misin?",
      [
        { text: "Vazgeç", style: "cancel" },
        { 
          text: "Hepsini Sil", 
          style: "destructive", 
          onPress: () => clearHistory() 
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: HistoryRecord }) => (
    <View style={styles.historyCard}>
      {/* Tarih Başlığı ve Sil Butonu */}
      <View style={styles.cardHeaderRow}>
        <View style={styles.dateContainer}>
          <Ionicons name="calendar-outline" size={20} color="#666" />
          <Text style={styles.dateText}>{formatDate(item.date)}</Text>
        </View>

        {/* TEKİL SİLME BUTONU */}
        <TouchableOpacity onPress={() => handleDeleteOne(item.date)} style={styles.deleteIconBtn}>
           <Ionicons name="trash-outline" size={20} color="#FF5252" />
        </TouchableOpacity>
      </View>

      <LinearGradient
        colors={['#B9FBC0', '#4FACFE']} 
        start={{ x: 0, y: 0 }} 
        end={{ x: 1, y: 0 }} 
        style={styles.divider}
      />

      <View style={styles.statsRow}>
        {/* Adım Bilgisi */}
        <View style={styles.statItem}>
          <View style={[styles.iconContainer, { backgroundColor: '#dff4e1ff' }]}>
             <Ionicons name="footsteps" size={20} color="#4CAF50" />
          </View>
          <View>
             <Text style={styles.statValue}>{item.steps}</Text>
             <Text style={styles.statLabel}>Adım</Text>
          </View>
        </View>

        {/* Su Bilgisi */}
        <View style={styles.statItem}>
          <View style={[styles.iconContainer, { backgroundColor: '#cde9fd62' }]}>
            <Image
              source={require('../../assets/images/water-bottle.png')}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
          </View>
          <View>
             <Text style={styles.statValue}>{item.water}</Text>
             <Text style={styles.statLabel}>Bardak Su</Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={['#b9fbc054', 'rgba(79, 184, 254, 0.2)']}
      style={{ flex: 1 }}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <View style={styles.container}>
        
        {/* BAŞLIK VE TOPLU SİLME BUTONU */}
        <View style={styles.header}>
          <Text style={styles.title}>Geçmiş</Text>
          
          {history.length > 0 && (
            <TouchableOpacity onPress={handleClearAll} style={styles.clearAllBtn}>
               <Ionicons name="trash-bin-outline" size={22} color="#FF5252" />
               <Text style={styles.clearAllText}>Temizle</Text>
            </TouchableOpacity>
          )}
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Henüz geçmiş kaydı bulunmuyor.</Text>
            <Text style={styles.emptySubText}>Yarın olduğunda bugünkü verilerin buraya eklenecek.</Text>
          </View>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item) => item.date}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  // --- HEADER DÜZENİ ---
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: -10,
    paddingHorizontal: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 5,
  },
  clearAllText: {
    color: '#FF5252',
    fontWeight: '600',
    fontSize: 14,
  },

  // --- KART TASARIMI ---
  historyCard: {
    backgroundColor:'#ffffff7d',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  // Kartın üst satırı (Tarih ve Sil butonu yan yana)
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#444',
  },
  deleteIconBtn: {
    padding: 5,
  },

  divider: {
    height: 2,
    marginBottom: 15,
    marginTop: -5,
    borderRadius: 1.5,
    opacity: 0.7,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
  },
  
  // --- BOŞ EKRAN ---
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#888',
    marginTop: 20,
  },
  emptySubText: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 5,
    textAlign: 'center',
    width: '80%',
  },
});