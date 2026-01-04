import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TextInput, 
  TouchableOpacity, Image, StatusBar, KeyboardAvoidingView, Platform, Alert, ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// signOut fonksiyonunu da ekledik ki yetkisiz ise atalım
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Veri okuma fonksiyonları
import { auth, db } from '../../firebaseConfig'; 

export default function TrainerLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (email === '' || password === '') {
      Alert.alert('Eksik Bilgi', 'Lütfen e-posta ve şifrenizi girin.');
      return;
    }

    setLoading(true);
    try {
      // 1. Önce Firebase Auth ile E-posta/Şifre doğru mu diye bak
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Şifre doğruysa, şimdi Firestore'dan bu adamın ROLÜNE bak
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();

        // --- KRİTİK KONTROL ---
        if (userData.role === 'trainer') {
          // ROLÜ HOCA İSE: Hoşgeldin hocam geç içeri
          setLoading(false);
          navigation.replace('TrainerHome'); 
        } else {
          // ROLÜ HOCA DEĞİLSE: Dur bakalım!
          // Hemen çıkış yaptırıyoruz ki oturum açık kalmasın
          await signOut(auth);
          setLoading(false);
          Alert.alert('Yetkisiz Giriş', 'Bu panel sadece eğitmenler içindir. Lütfen üye girişini kullanın.');
        }
      } else {
        // Kullanıcı veritabanında kayıtlı değilse de atalım
        await signOut(auth);
        setLoading(false);
        Alert.alert('Hata', 'Kullanıcı kaydı bulunamadı.');
      }

    } catch (error) {
      setLoading(false);
      let errorMsg = 'Giriş yapılamadı.';
      if (error.code === 'auth/invalid-email') errorMsg = 'Geçersiz e-posta adresi.';
      if (error.code === 'auth/user-not-found') errorMsg = 'Böyle bir kullanıcı bulunamadı.';
      if (error.code === 'auth/wrong-password') errorMsg = 'Şifre hatalı.';
      if (error.code === 'auth/too-many-requests') errorMsg = 'Çok fazla deneme yaptınız. Biraz bekleyin.';
      Alert.alert('Hata', errorMsg);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090C16" />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, justifyContent: 'center' }}
      >
        <View style={styles.contentContainer}>
          
          {/* LOGO */}
          <View style={styles.logoContainer}>
            <View style={styles.iconBox}>
              <Ionicons name="barbell" size={40} color="white" />
            </View>
          </View>

          <Text style={styles.title}>Eğitmen Girişi</Text>
          <Text style={styles.subtitle}>Yönetici hesabınıza giriş yapın</Text>

          {/* INPUTLAR */}
          <View style={styles.inputWrapper}>
            <View style={styles.inputContainer}>
              <Ionicons name="mail" size={20} color="#666" style={{ marginRight: 10 }} />
              <TextInput
                style={styles.input}
                placeholder="E-posta"
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed" size={20} color="#666" style={{ marginRight: 10 }} />
              <TextInput
                style={styles.input}
                placeholder="Şifre"
                placeholderTextColor="#666"
                secureTextEntry={!isPasswordVisible}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                <Ionicons name={isPasswordVisible ? "eye-off" : "eye"} size={20} color="#666" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity style={styles.forgotPass}>
              <Text style={styles.forgotPassText}>Şifremi Unuttum</Text>
            </TouchableOpacity>
          </View>

          {/* GİRİŞ BUTONU */}
          <TouchableOpacity 
            style={styles.loginButton} 
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.loginButtonText}>Panele Gir</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Eğitmen değil misiniz? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.signupText}>Üye Girişine Dön</Text>
            </TouchableOpacity>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  contentContainer: { paddingHorizontal: 24, width: '100%' },
  logoContainer: { alignItems: 'center', marginBottom: 24 },
  iconBox: { width: 80, height: 80, backgroundColor: '#2E64E5', borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#2E64E5', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#888', textAlign: 'center', marginBottom: 40 },
  inputWrapper: { marginBottom: 24 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12, paddingHorizontal: 16, height: 56, marginBottom: 16, borderWidth: 1, borderColor: '#232836' },
  input: { flex: 1, color: 'white', fontSize: 16 },
  forgotPass: { alignSelf: 'flex-end' },
  forgotPassText: { color: '#888', fontSize: 14 },
  loginButton: { backgroundColor: '#2E64E5', height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center', shadowColor: '#2E64E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  loginButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  footerText: { color: '#888', fontSize: 14 },
  signupText: { color: '#2E64E5', fontSize: 14, fontWeight: 'bold' },
});