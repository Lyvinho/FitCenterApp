import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  KeyboardAvoidingView, Platform, StatusBar, Alert, ActivityIndicator 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { signInWithEmailAndPassword } from 'firebase/auth'; 
import { doc, getDoc } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Eksik Bilgi', 'Lütfen e-posta ve şifrenizi giriniz.');
      return;
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();
        
        if (userData.role === 'trainer') {
          navigation.replace('TrainerHome'); 
        } else {
          navigation.replace('MemberDashboard'); 
        }
      } else {
        navigation.replace('MemberDashboard');
      }

    } catch (error) {
      let msg = "Giriş başarısız.";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        msg = "E-posta veya şifre hatalı.";
      } else if (error.code === 'auth/invalid-email') {
        msg = "Geçersiz e-posta formatı.";
      } else if (error.code === 'auth/too-many-requests') {
        msg = "Çok fazla deneme yaptınız. Lütfen bekleyin.";
      }
      Alert.alert("Hata", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090C16" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.content}>
        
        {/* LOGO ALANI */}
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}>
             <MaterialCommunityIcons name="dumbbell" size={40} color="white" />
          </View>
          <Text style={styles.appName}>FitCenter</Text>
          <Text style={styles.appSubtitle}>Üye Girişi</Text>
        </View>

        {/* FORM ALANI */}
        <View style={styles.formContainer}>
          <Text style={styles.label}>E-posta</Text>
          <View style={styles.inputWrapper}>
             <MaterialCommunityIcons name="email" size={20} color="#666" style={{marginRight: 10}} />
             <TextInput 
               style={styles.input}
               placeholder="E-posta"
               placeholderTextColor="#555"
               keyboardType="email-address"
               autoCapitalize="none"
               value={email}
               onChangeText={setEmail}
             />
          </View>

          <Text style={styles.label}>Şifre</Text>
          <View style={styles.inputWrapper}>
             <MaterialCommunityIcons name="lock" size={20} color="#666" style={{marginRight: 10}} />
             <TextInput 
               style={styles.input}
               placeholder="Şifre"
               placeholderTextColor="#555"
               secureTextEntry
               value={password}
               onChangeText={setPassword}
             />
          </View>

          <View style={styles.buttonContainer}>
            {/* GİRİŞ BUTONU (ESKİ CANLI RENKLER) */}
            <TouchableOpacity onPress={handleLogin} disabled={loading}>
              <LinearGradient
                colors={['#00E0FF', '#0047FF']} // Canlı Mavi/Cyan Gradient
                start={{x: 0, y: 0}} end={{x: 1, y: 0}}
                style={styles.gradientButton}
              >
                {loading ? <ActivityIndicator color="white"/> : <Text style={styles.buttonText}>Giriş Yap</Text>}
              </LinearGradient>
            </TouchableOpacity>

            {/* KAYIT OL (ESKİ CANLI RENKLER) */}
            <TouchableOpacity style={{ marginTop: 16 }} onPress={() => navigation.navigate('SignUp')}>
              <LinearGradient
                colors={['#9D00FF', '#2E64E5']} // Canlı Mor/Mavi Gradient
                start={{x: 0, y: 0}} end={{x: 1, y: 0}}
                style={styles.gradientButton}
              >
                <Text style={styles.buttonText}>Kayıt Ol</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={{ marginTop: 20 }}>
              <Text style={styles.forgotPass}>Şifremi Unuttum</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ALT KISIM (Sadece Copyright) */}
        <View style={styles.footer}>
           <Text style={styles.copyright}>© 2024 FitCenter. Tüm hakları saklıdır.</Text>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  content: { 
    flex: 1, 
    justifyContent: 'center', 
    paddingHorizontal: 24, 
    paddingTop: 60 // Ekranı aşağıda tutmak için boşluk korundu
  },
  
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logoBox: { width: 80, height: 80, borderRadius: 20, borderWidth: 1, borderColor: '#333', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  appName: { fontSize: 32, fontWeight: 'bold', color: 'white' },
  appSubtitle: { fontSize: 16, color: '#888', marginTop: 8 },

  formContainer: { width: '100%' },
  label: { color: '#CCC', marginBottom: 8, marginTop: 16 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12, height: 56, paddingHorizontal: 16, borderWidth: 1, borderColor: '#333' },
  input: { flex: 1, color: 'white', fontSize: 16 },
  
  buttonContainer: { marginTop: 40 }, // Butonlar arası boşluk korundu
  gradientButton: { height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, elevation: 5 },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  
  forgotPass: { color: '#00E0FF', textAlign: 'center', fontSize: 14 },
  
  footer: { marginTop: 60, alignItems: 'center' },
  copyright: { color: '#555', fontSize: 12 }
});