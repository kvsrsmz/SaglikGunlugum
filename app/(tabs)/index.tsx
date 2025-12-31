import { useUser } from '@/context/UserContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Keyboard,
  Image,
  Platform,             
  KeyboardAvoidingView  
} from 'react-native';
import Svg, { Circle, ClipPath, Defs, Path, Rect, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

// --- SABİT SINIRLAR ---
const MAX_DAILY_STEPS = 60000;
const MAX_DAILY_WATER = 30;

type ProgressCircleProps = {
  size: number;
  progress: number;
  children?: React.ReactNode;
};

type WaterGlassProps = {
  progress: number;
  total: number;
  current: number;
};

// --- ADIM HALKASI BİLEŞENİ ---
const ProgressCircle = ({ size, progress, children }: ProgressCircleProps) => {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const validProgress = Math.min(Math.max(progress, 0), 1);
  const strokeDashoffset = circumference - (validProgress * circumference);
  const angle = validProgress * 2 * Math.PI;
  const knobX = size / 2 + radius * Math.cos(angle);
  const knobY = size / 2 + radius * Math.sin(angle);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <LinearGradient
        colors={['rgba(79, 184, 254, 0.54)', '#b9fbc0ff']}
        style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <SvgLinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#4facfe" stopOpacity="1" />
            <Stop offset="1" stopColor="#B9FBC0" stopOpacity="1" />
          </SvgLinearGradient>
        </Defs>
        <Circle stroke="rgba(255, 255, 255, 0.5)" fill="none" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} />
        <Circle stroke="url(#grad)" fill="none" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={strokeDashoffset} strokeLinecap="round" />
        {validProgress > 0 && (
          <Circle cx={knobX} cy={knobY} r={strokeWidth / 1.5} fill="white" stroke="rgba(0,0,0,0.1)" strokeWidth={2} />
        )}
      </Svg>
      {children}
    </View>
  );
};

// --- SU BARDAĞI BİLEŞENİ ---
const WaterGlass = ({ progress, total, current }: WaterGlassProps) => {
  const originalWidth = 120;
  const originalHeight = 160;
  const displayWidth = originalWidth * 0.7;
  const displayHeight = originalHeight * 0.7;
  const validProgress = Math.min(Math.max(progress, 0), 1);
  const waterHeight = validProgress * originalHeight;
  const glassPath = `M 10,0 L 25,140 Q 60,160 95,140 L 110,0 Z`;

  return (
    <View style={styles.glassWrapper}>
      <LinearGradient
        colors={['rgba(79, 184, 254, 0.54)', '#b9fbc0b1']}
        style={styles.glassBackgroundOrb}
      />
      <Svg
        width={displayWidth}
        height={displayHeight}
        viewBox={`0 0 ${originalWidth} ${originalHeight}`}
        style={{ marginBottom: 5 }}
      >
        <Defs>
          <ClipPath id="glassClip"><Path d={glassPath} /></ClipPath>
          <SvgLinearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#b9fbc03b" stopOpacity="1" />
            <Stop offset="1" stopColor="rgba(100, 190, 250, 0.39)" stopOpacity="1" />
          </SvgLinearGradient>
        </Defs>
        <Path d={glassPath} fill="rgba(255, 255, 255, 0.4)" stroke="rgba(255, 255, 255, 0.8)" strokeWidth="5" />
        <Rect x="0" y={originalHeight - waterHeight} width="120" height={waterHeight} fill="url(#waterGrad)" clipPath="url(#glassClip)" />
        {validProgress > 0.1 && (
          <>
            <Circle cx="40" cy={originalHeight - 20} r="4" fill="rgba(255,255,255,0.6)" />
            <Circle cx="70" cy={originalHeight - 40} r="6" fill="rgba(255,255,255,0.5)" />
            <Circle cx="50" cy={originalHeight - 60} r="3" fill="rgba(255,255,255,0.7)" />
          </>
        )}
        <Path d="M 20,10 L 30,130 Q 60,145 85,130" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="3" strokeLinecap="round" />
      </Svg>
      <View style={styles.glassTextContainer}>
        <Text style={styles.glassBigText}>{current}/{total}</Text>
        <Text style={styles.glassSmallText}>bardak</Text>
      </View>
    </View>
  );
};

export default function HomeScreen() {
  const { user, dailyStats, updateWater, updateSteps, logout } = useUser();
  const router = useRouter();

  // --- KALICI INPUT STATE'LERİ ---
  const [customStepInput, setCustomStepInput] = useState('');
  const [customWaterInput, setCustomWaterInput] = useState('');

  useEffect(() => {
    const checkUser = setTimeout(() => {
      if (!user) {
        router.replace('/login');
      }
    }, 100);
    return () => clearTimeout(checkUser);
  }, [user]);

  if (!user) return null;

  const handleLogout = () => {
    Alert.alert("Çıkış Yap", "Uygulamadan çıkmak istediğine emin misin?", [
      { text: "Vazgeç", style: "cancel" },
      { text: "Çıkış Yap", style: "destructive", onPress: () => logout() }
    ]);
  };

  // --- SABİT BUTON FONKSİYONLARI ---
  const handleFixedAddSteps = () => {
    if (dailyStats.steps + 500 > MAX_DAILY_STEPS) {
      Alert.alert("Sınır", "Maksimum adım sınırına ulaştınız.");
      return;
    }
    updateSteps(500);
  };

  const handleFixedAddWater = () => {
    if (dailyStats.water + 1 > MAX_DAILY_WATER) {
      Alert.alert("Sınır", "Maksimum su sınırına ulaştınız.");
      return;
    }
    updateWater(1);
  };

  // --- MANUEL INPUT FONKSİYONLARI ---
  const handleCustomAddSteps = () => {
    const value = parseInt(customStepInput);
    if (isNaN(value) || value <= 0) return; // Boşsa veya 0 ise işlem yapma

    if (dailyStats.steps + value > MAX_DAILY_STEPS) {
      Alert.alert("Uyarı", `Günlük sınır aşılıyor.`);
      return;
    }
    updateSteps(value);
    setCustomStepInput(''); // Kutuyu temizle
    Keyboard.dismiss();
  };

  const handleCustomAddWater = () => {
    const value = parseInt(customWaterInput);
    if (isNaN(value) || value <= 0) return;

    if (dailyStats.water + value > MAX_DAILY_WATER) {
      Alert.alert("Uyarı", `Günlük sınır aşılıyor.`);
      return;
    }
    updateWater(value);
    setCustomWaterInput(''); // Kutuyu temizle
    Keyboard.dismiss();
  };

  const stepProgress = user.stepGoal > 0 ? dailyStats.steps / user.stepGoal : 0;
  const waterProgress = user.waterGoal > 0 ? dailyStats.water / user.waterGoal : 0;

  return (
    <LinearGradient
      colors={['#b9fbc054', 'rgba(79, 184, 254, 0.2)']}
      style={{ flex: 1 }}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      {/* KLAVYE KORUYUCU VIEW BAŞLANGICI */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0} // Gerekirse bu sayıyı artırabilirsin
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={{ paddingBottom: 100 }}
          keyboardShouldPersistTaps="handled" // Klavye açıkken butonlara basabilmek için
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Merhaba, {user.username} 
                <Image
                  source={require('../../assets/images/hello.png')}
                  style={{
                    width: 34,
                    height: 34, 
                  }}
                  resizeMode="contain"
                />
              </Text>
              <Text style={styles.date}>{new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                <Image
                  source={require('../../assets/images/logout.png')}
                  style={{ width: 24, height: 24, tintColor: '#e04747ff' }}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsContainer}>

           

            {/* --- ADIM KARTI --- */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="footsteps" size={20} color="#4CAF50" />
                <Text style={styles.cardTitle}>Günlük Adım</Text>
              </View>

              <View style={styles.circleContainer}>
                <ProgressCircle size={180} progress={stepProgress}>
                  <View style={styles.circleInner}>
                    <Text style={[styles.bigNumber,]}>{dailyStats.steps}</Text>
                    <Text style={styles.smallLabel}>/ {user.stepGoal} adım</Text>
                    <Image source={require('../../assets/images/running.png')} style={{ width: 24, height: 24, tintColor: '#505050ff', marginTop: 10 }} resizeMode="contain" />
                  </View>
                </ProgressCircle>
              </View>

              {/* --- AKSİYON SATIRI (ADIM) --- */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionButtonMinus} onPress={() => updateSteps(-500)}>
                  <Ionicons name="remove" size={24} color="#FF5252" />
                </TouchableOpacity>

                <View style={styles.permanentInputWrapper}>
                  <TextInput
                    style={styles.permanentInput}
                    placeholder="Adım gir..."
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={customStepInput}
                    onChangeText={setCustomStepInput}
                  />
                  <TouchableOpacity style={styles.inputSendButton} onPress={handleCustomAddSteps}>
                    <Image
                      source={require('../../assets/images/verified1.png')}
                      style={{
                        width: 24,
                        height: 24,
                        marginLeft: -20,
                      }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.actionButtonPlus} onPress={handleFixedAddSteps}>
                  <Ionicons name="add" size={28} color="black" />
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>Soldan 500 düş, Sağdan 500 ekle veya yaz.</Text>
            </View>

            {/* --- SU KARTI --- */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Image
                  source={require('../../assets/images/water-bottle.png')}
                  style={{
                    width: 24,
                    height: 24,
                  }}
                  resizeMode="contain"
                />
                <Text style={styles.cardTitle}>Su Tüketimi</Text>
              </View>

              <View style={styles.glassContainer}>
                <WaterGlass progress={waterProgress} total={user.waterGoal} current={dailyStats.water} />
              </View>

              {/* --- AKSİYON SATIRI (SU) --- */}
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionButtonMinus} onPress={() => updateWater(-1)}>
                  <Ionicons name="remove" size={24} color="#FF5252" />
                </TouchableOpacity>

                <View style={styles.permanentInputWrapper}>
                  <TextInput
                    style={styles.permanentInput}
                    placeholder="Bardak gir..."
                    placeholderTextColor="#999999ff"
                    keyboardType="numeric"
                    value={customWaterInput}
                    onChangeText={setCustomWaterInput}
                  />
                  <TouchableOpacity style={[styles.inputSendButton]} onPress={handleCustomAddWater}>
                    <Image
                      source={require('../../assets/images/verified.png')}
                      style={{
                        width: 24,
                        height: 24,
                        marginLeft: -20,
                      }}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={[styles.actionButtonPlus, { backgroundColor: '#97cbf8ff' }]} onPress={handleFixedAddWater}>
                  <Ionicons name="add" size={28} color="black" />
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>Soldan 1 düş, Sağdan 1 ekle veya yaz.</Text>
            </View>

          </View>

          

        </ScrollView>
      </KeyboardAvoidingView>
      {/* KLAVYE KORUYUCU BİTİŞİ */}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    borderRadius: 20,
    width: 370,
    marginLeft: -8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000ff',
    marginTop: 4,
  },
  logoutButton: {
    width: 45,
    height: 45,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    gap: 20,
  },
  card: {
    backgroundColor: '#ffffff7d',
    borderRadius: 24,
    padding: 20,
    borderColor: 'rgba(255, 255, 255, 0.58)',
    borderWidth: 3,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#444',
  },
  circleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  circleInner: {
    alignItems: 'center',
    zIndex: 2,
  },
  bigNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffffff',
  },
  smallLabel: {
    fontSize: 14,
    color: '#434343ff',
    marginTop: 2,
  },

  // --- YENİ AKSİYON SATIRI STİLLERİ ---
  actionRow: {
    flexDirection: 'row',
    gap: 10, // Öğeler arası boşluk
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  // Kırmızı (Azalt) Butonu
  actionButtonMinus: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  // Yeşil/Mavi (Ekle) Butonu
  actionButtonPlus: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#B9FBC0',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
                

  // ORTADAKİ INPUT ALANI
  permanentInputWrapper: {
    flex: 1, // Kalan boşluğu doldur
    height: 48,
    backgroundColor: '#ffffffd8',
    borderRadius: 24, // Yuvarlak kenar
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 15,
    paddingRight: 5,
    elevation: 1, // Hafif gölge
  },
  permanentInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    color: '#333',
  },
  // Inputun içindeki yuvarlak buton
  inputSendButton: {
    width: 26,
    height: 26,
    borderRadius: 18,
    //backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#888',
    marginTop: 8,
    fontStyle: 'italic',
  },

  // --- DİĞERLERİ ---
  motivationCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF8E1',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    gap: 15,
    marginTop: 10,
    marginBottom: 40,
  },
  motivationTextContainer: {
    flex: 1,
  },
  motivationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F57F17',
  },
  motivationSubtitle: {
    fontSize: 13,
    color: '#F9A825',
    marginTop: 4,
  },
  glassContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    height: 180,
  },
  glassWrapper: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glassBackgroundOrb: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderColor: 'rgba(255, 255, 255, 0.33)',
    borderWidth: 3,
  },
  glassTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 0,
  },
  glassBigText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffffff',
    marginTop: -5,
  },
  glassSmallText: {
    fontSize: 14,
    color: '#666',
  },
});