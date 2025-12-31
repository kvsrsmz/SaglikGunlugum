import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ImageBackground, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { useUser } from '@/context/UserContext';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

export default function RegisterScreen() {
  const router = useRouter();
  const { registerUser } = useUser();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  // 1. YENİ STATE: Şifre Tekrarı için
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [stepGoal, setStepGoal] = useState('10000');
  const [waterGoal, setWaterGoal] = useState('8');

  const handleRegister = async () => {
    // 2. KONTROL: Boş alan var mı?
    if (!username || !password || !confirmPassword) {
      Alert.alert("Eksik Bilgi", "Lütfen tüm alanları doldurunuz.");
      return;
    }

    // 3. KONTROL: Şifreler eşleşiyor mu?
    if (password !== confirmPassword) {
      Alert.alert("Hata", "Girdiğiniz şifreler birbiriyle uyuşmuyor.");
      return;
    }

    const success = await registerUser(username, password, stepGoal, waterGoal);
    
    if (success) {
      Alert.alert("Başarılı", "Kayıt oluşturuldu! Şimdi giriş yapabilirsiniz.", [
        { text: "Tamam", onPress: () => router.replace('/login') } 
      ]);
    }
  };

  return (
    <ImageBackground 
      source={require('@/assets/images/bg.png')} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          
          {/* BUZLU CAM KARTI */}
          <BlurView intensity={20} tint="light" style={styles.glassCard}>
            
            <Text style={styles.title}>HESAP OLUŞTUR</Text>
            <Text style={styles.subtitle}>Sağlık hedeflerini belirle ve yolculuğa başla.</Text>
             <View style={styles.iconContainer}>
               <Ionicons name="person" size={35} color="#919090ff" />
            </View>
            
            {/* --- FORM ALANLARI --- */}
            
            {/* Kullanıcı Adı */}
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#555" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Kullanıcı Adı" 
                placeholderTextColor="#666"
                value={username} 
                onChangeText={setUsername} 
              />
            </View>

            {/* Şifre */}
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#555" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Şifre" 
                placeholderTextColor="#666"
                secureTextEntry 
                value={password} 
                onChangeText={setPassword} 
              />
            </View>

            {/* 4. YENİ ALAN: Şifre Tekrar */}
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#555" style={styles.inputIcon} />
              <TextInput 
                style={styles.input} 
                placeholder="Şifre (Tekrar)" 
                placeholderTextColor="#666"
                secureTextEntry 
                value={confirmPassword} 
                onChangeText={setConfirmPassword} 
              />
            </View>

            {/* Yan Yana Inputlar (Adım ve Su) */}
            
            {/* YENİ EKLENEN KISIM: AÇIKLAMA BAŞLIĞI */}
            <Text style={styles.sectionLabel}>Günlük Hedefleriniz</Text>
            
            <View style={styles.row}>
                <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                    <Ionicons name="footsteps-outline" size={18} color="#555" style={styles.inputIcon} />
                    <TextInput 
                        style={styles.input} 
                        placeholder="Adım (Örn: 10000)" // Placeholder'ı da biraz daha açıklayıcı yaptım
                        placeholderTextColor="#666"
                        keyboardType="numeric" 
                        value={stepGoal} 
                        onChangeText={setStepGoal} 
                    />
                </View>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                    <Ionicons name="water-outline" size={18} color="#555" style={styles.inputIcon} />
                    <TextInput 
                        style={styles.input} 
                        placeholder="Su (Bardak)" // Placeholder'ı da biraz daha açıklayıcı yaptım
                        placeholderTextColor="#666"
                        keyboardType="numeric" 
                        value={waterGoal} 
                        onChangeText={setWaterGoal} 
                    />
                </View>
            </View>

            {/* GRADIENT BUTON */}
            <TouchableOpacity onPress={handleRegister} style={styles.buttonTouchable}>
              <LinearGradient
                colors={['#4FACFE', '#B9FBC0']} 
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.gradientButton}
              >
                <Text style={styles.buttonText}>KAYIT OL</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace('/login')} style={styles.loginLink}>
                <Text style={styles.loginText}>
                    Zaten hesabın var mı? <Text style={styles.loginTextBold}>Giriş Yap</Text>
                </Text>
            </TouchableOpacity>

          </BlurView>

        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  glassCard: {
    width: 340,
    borderRadius: 25,
    padding: 25,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
   backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 15,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 50,
    width: '100%',
    borderWidth: 1,
   borderColor: '#ffffff43',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#333',
    height: '100%',
  },
  row: {
    flexDirection: 'row',
    width: '100%',
  },
  buttonTouchable: {
    width: '100%',
    marginTop: 10,
    alignItems: 'center',
    shadowColor: '#4facfe',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  gradientButton: {
    width: '60%', 
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'black',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  loginLink: {
    marginTop: 20,
  },
  loginText: {
    fontSize: 14,
    color: '#444',
  },
  loginTextBold: {
    fontWeight: 'bold',
    color: '#222', 
    textDecorationLine: 'underline', 
  },
  sectionLabel: {
    alignSelf: 'flex-start', // Yazıyı sola yaslar
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 8, // Kutucuklarla arasında biraz boşluk bırakır
    marginLeft: 5,   // Soldan hizayı inputlarla eşitler
  },
});