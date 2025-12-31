import React, { useState } from 'react';
import { 
  View, 
  Text, 
  Image,
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ImageBackground, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
// 1. Stack'i import ediyoruz
import { useRouter, Stack } from 'expo-router'; 
import { useUser } from '@/context/UserContext';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen() {
  const router = useRouter();
  const { loginUser } = useUser();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Eksik Bilgi", "Lütfen kullanıcı adı ve şifrenizi giriniz.");
      return;
    }

    const success = await loginUser(username, password);
    if (success) {
      router.replace('/(tabs)');
    }
  };

  return (
    <ImageBackground 
      source={require('@/assets/images/bg.png')} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      {/* 2. BURASI EKLENDİ: Bu sayfada Header (Başlık) görünmesin dedik */}
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          
          <BlurView intensity={20} tint="light" style={styles.glassCardContainer}>
            <LinearGradient
               colors={['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.05)']}
               start={{ x: 0, y: 0 }}
               end={{ x: 1, y: 1 }}
               style={styles.glassCardInner}
            >

              <View >
                 <Image
                   source={require('@/assets/images/logo.png')} // Dosya adınız farklıysa burayı düzeltin
                   style={styles.logoImage}
                   resizeMode="contain"
                 />
              </View>
              
              
              <Text style={styles.subtitle}>Adım Adım, Yudum Yudum Sağlık.</Text>

              {/* Kullanıcı Adı */}
              <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#555" style={styles.inputIcon} />
                  <TextInput 
                      style={styles.input} 
                      placeholder="Kullanıcı Adı" 
                      placeholderTextColor="#666"
                      value={username} 
                      onChangeText={setUsername} 
                      autoCapitalize="none"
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

              <TouchableOpacity onPress={handleLogin} style={styles.buttonTouchable}>
                  <LinearGradient
                    colors={['#4FACFE', '#B9FBC0']} 
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 0}}
                    style={styles.gradientButton}
                  >
                    <Text style={styles.buttonText}>GİRİŞ YAP</Text>
                  </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.replace('/register')} style={styles.footerLink}>
                  <Text style={styles.footerText}>
                      Hesabın yok mu? <Text style={styles.footerTextBold}>Hemen Kayıt Ol</Text>
                  </Text>
              </TouchableOpacity>

            </LinearGradient>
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
  glassCardContainer: {
    width: 340,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.34)',
  },
  glassCardInner: {
    padding: 25,
    alignItems: 'center',
    width: '100%',
  },
 
  logoImage: {
    width: 200, 
    height: 200,
  },
  subtitle: {
    fontSize: 16,
    color: '#312f2fff',
    marginBottom: 30, 
    marginTop: -10,
    textAlign: 'center',
    paddingHorizontal: 10,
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
    borderWidth: 3,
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
  footerLink: {
    marginTop: 25,
  },
  footerText: {
    fontSize: 14,
    color: '#444',
  },
  footerTextBold: {
    fontWeight: 'bold',
    color: '#222',
    textDecorationLine: 'underline',
  }
});