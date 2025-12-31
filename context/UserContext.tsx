import React, { createContext, useState, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

// --- TİP TANIMLAMALARI ---
type UserData = {
  username: string;
  password: string;
  stepGoal: number;
  waterGoal: number;
};

type DailyData = {
  steps: number;
  water: number;
  date: string;
};

// Geçmiş verisi için tip
export type HistoryRecord = {
  date: string;
  steps: number;
  water: number;
};

type UserContextType = {
  user: UserData | null;
  dailyStats: DailyData;
  history: HistoryRecord[];
  
  // --- TEST VE YÖNETİM FONKSİYONLARI ---
  addFakeData: () => Promise<void>; 
  clearHistory: () => Promise<void>;
  deleteHistoryItem: (date: string) => Promise<void>; // Tekil silme eklendi
  // -------------------------------------
  
  registerUser: (username: string, password: string, stepGoal: string, waterGoal: string) => Promise<boolean>;
  loginUser: (username: string, password: string) => Promise<boolean>;
  updateWater: (amount: number) => void;
  updateSteps: (amount: number) => void;
  logout: () => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserData | null>(null);
  
  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const todayDate = getTodayDate();

  const [dailyStats, setDailyStats] = useState<DailyData>({
    steps: 0,
    water: 0,
    date: todayDate,
  });

  const [history, setHistory] = useState<HistoryRecord[]>([]);

  // --- 1. TEST VERİSİ YÜKLEME ---
  const addFakeData = async () => {
    if (!user) return;
    
    const fakeHistory: HistoryRecord[] = [];
    
    // Son 30 gün için döngü
    for (let i = 1; i <= 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i); // Bugünden i gün geriye git
      const dateStr = d.toISOString().split('T')[0];

      fakeHistory.push({
        date: dateStr,
        // 2000 ile 12000 arası rastgele adım
        steps: Math.floor(Math.random() * 10000) + 2000, 
        // 2 ile 12 arası rastgele su
        water: Math.floor(Math.random() * 10) + 2,      
      });
    }

    setHistory(fakeHistory);
    await AsyncStorage.setItem(`history_${user.username}`, JSON.stringify(fakeHistory));
    Alert.alert("Başarılı", "30 günlük deneme verisi yüklendi! Grafiklere bakabilirsin.");
  };

  // --- 2. TÜM GEÇMİŞİ TEMİZLEME ---
  const clearHistory = async () => {
    if (!user) return;
    setHistory([]);
    await AsyncStorage.removeItem(`history_${user.username}`);
    Alert.alert("Temizlendi", "Geçmiş veriler silindi.");
  };

  // --- 3. TEKİL KAYIT SİLME ---
  const deleteHistoryItem = async (dateToDelete: string) => {
    if (!user) return;
    
    // Silinecek tarih dışındakileri filtrele
    const newHistory = history.filter(item => item.date !== dateToDelete);
    
    // State ve Hafızayı güncelle
    setHistory(newHistory);
    await AsyncStorage.setItem(`history_${user.username}`, JSON.stringify(newHistory));
  };

  // --- 4. VERİLERİ YÜKLE ---
  const loadStatsForUser = async (username: string) => {
    try {
      const currentStatsKey = `current_stats_${username}`;
      const historyKey = `history_${username}`;

      // A. Geçmişi Yükle
      const storedHistoryString = await AsyncStorage.getItem(historyKey);
      if (storedHistoryString) {
        setHistory(JSON.parse(storedHistoryString));
      } else {
        setHistory([]);
      }

      // B. Günlük Veriyi Yükle ve Kontrol Et
      const storedStatsString = await AsyncStorage.getItem(currentStatsKey);

      if (storedStatsString) {
        const storedStats: DailyData = JSON.parse(storedStatsString);

        if (storedStats.date !== todayDate) {
          // --- YENİ GÜN ---
          console.log("Yeni gün tespit edildi. Arşivleniyor...");
          
          // 1. Geçmişi güncelle (State + Storage)
          const newHistoryItem = { 
            date: storedStats.date, 
            steps: storedStats.steps, 
            water: storedStats.water 
          };
          
          const storedHistoryList = storedHistoryString ? JSON.parse(storedHistoryString) : [];
          const updatedHistory = [newHistoryItem, ...storedHistoryList];
          
          setHistory(updatedHistory);
          await AsyncStorage.setItem(historyKey, JSON.stringify(updatedHistory));

          // 2. Bugünü sıfırla
          const newDayStats = { steps: 0, water: 0, date: todayDate };
          setDailyStats(newDayStats);
          await AsyncStorage.setItem(currentStatsKey, JSON.stringify(newDayStats));
          
        } else {
          // --- AYNI GÜN ---
          setDailyStats(storedStats);
        }
      } else {
        // --- İLK KEZ ---
        const newStats = { steps: 0, water: 0, date: todayDate };
        setDailyStats(newStats);
        await AsyncStorage.setItem(currentStatsKey, JSON.stringify(newStats));
      }
    } catch (e) {
      console.error("Veri yükleme hatası:", e);
    }
  };

  // --- KULLANICI İŞLEMLERİ ---
  const registerUser = async (username: string, password: string, stepGoal: string, waterGoal: string) => {
    try {
      const existingData = await AsyncStorage.getItem('local_user_db');
      let users: UserData[] = [];
      if (existingData) {
        const parsed = JSON.parse(existingData);
        users = Array.isArray(parsed) ? parsed : [parsed];
      }
      const userExists = users.find(u => u.username === username);
      if (userExists) {
        Alert.alert("Hata", "Bu kullanıcı adı zaten kullanılıyor.");
        return false;
      }
      const newUser = {
        username,
        password,
        stepGoal: parseInt(stepGoal) || 10000,
        waterGoal: parseInt(waterGoal) || 8,
      };
      users.push(newUser);
      await AsyncStorage.setItem('local_user_db', JSON.stringify(users));
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const loginUser = async (username: string, password: string) => {
    try {
      const storedData = await AsyncStorage.getItem('local_user_db');
      if (!storedData) {
        Alert.alert("Hata", "Kullanıcı bulunamadı.");
        return false;
      }
      let users: UserData[] = [];
      const parsed = JSON.parse(storedData);
      users = Array.isArray(parsed) ? parsed : [parsed];
      const foundUser = users.find(u => u.username === username && u.password === password);

      if (foundUser) {
        setUser(foundUser);
        await loadStatsForUser(foundUser.username); 
        return true;
      } else {
        Alert.alert("Hata", "Bilgiler yanlış.");
        return false;
      }
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateWater = async (amount: number) => {
    if (!user) return;
    const newWater = Math.max(0, dailyStats.water + amount);
    const newStats = { ...dailyStats, water: newWater, date: todayDate }; 
    setDailyStats(newStats);
    await AsyncStorage.setItem(`current_stats_${user.username}`, JSON.stringify(newStats));
  };

  const updateSteps = async (amount: number) => {
    if (!user) return;
    const newSteps = Math.max(0, dailyStats.steps + amount);
    const newStats = { ...dailyStats, steps: newSteps, date: todayDate };
    setDailyStats(newStats);
    await AsyncStorage.setItem(`current_stats_${user.username}`, JSON.stringify(newStats));
  };

  const logout = () => {
    setUser(null);
    setDailyStats({ steps: 0, water: 0, date: todayDate });
    setHistory([]);
  };

  return (
    <UserContext.Provider value={{ 
        user, 
        dailyStats, 
        history, 
        addFakeData, 
        clearHistory, 
        deleteHistoryItem, // Value içine eklendi
        registerUser, 
        loginUser, 
        updateWater, 
        updateSteps, 
        logout 
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
};