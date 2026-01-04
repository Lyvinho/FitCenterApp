import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  StatusBar, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { createUserWithEmailAndPassword } from 'firebase/auth'; // Firebase Auth
import { doc, setDoc } from 'firebase/firestore'; // Firebase Firestore
import { auth, db } from '../../firebaseConfig'; // Config dosyanın yolu önemli!
import colors from '../constants/colors';

export default function SignUpScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false); // Yükleniyor durumu

  const handleSignUp = async () => {
    if (!name || !email || !password) {
      Alert.alert('Eksik Bilgi', 'Lütfen tüm alanları doldurunuz.');
      return;
    }
    if (!isChecked) {
      Alert.alert('Uyarı', 'Lütfen kullanım koşullarını kabul ediniz.');
      return;
    }

    setLoading(true);

    try {
      // 1. Firebase Auth ile Kullanıcı Oluştur
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Firestore'a Kullanıcı Detaylarını Yaz
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: name,
        email: email,
        role: 'member', // Varsayılan rol: Üye
        createdAt: new Date(),
        // Boş istatistik şablonu
        stats: { weight: 0, height: 0, age: 0 } 
      });

      setLoading(false);
      Alert.alert("Tebrikler!", "Hesabın oluşturuldu. Şimdi giriş yapabilirsin.", [
        { text: "Giriş Yap", onPress: () => navigation.navigate('Login') }
      ]);

    } catch (error) {
      setLoading(false);
      let msg = "Kayıt yapılamadı.";
      if (error.code === 'auth/email-already-in-use') msg = "Bu e-posta zaten kullanılıyor.";
      if (error.code === 'auth/weak-password') msg = "Şifre en az 6 karakter olmalı.";
      if (error.code === 'auth/invalid-email') msg = "Geçersiz e-posta formatı.";
      Alert.alert("Hata", msg);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Aramıza Katıl</Text>
          <Text style={styles.subtitle}>Fitness yolculuğuna başlamak için hesap oluştur</Text>

          <View style={styles.form}>
            {/* Ad Soyad */}
            <Text style={styles.label}>Ad Soyad</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color="#666" style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="Adınızı ve soyadınızı girin" 
                placeholderTextColor="#666"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* E-posta */}
            <Text style={styles.label}>E-posta</Text>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons name="email" size={20} color="#666" style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="ornek@email.com" 
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* Şifre */}
            <Text style={styles.label}>Şifre</Text>
            <View style={styles.inputContainer}>
              <MaterialCommunityIcons name="lock" size={20} color="#666" style={styles.icon} />
              <TextInput 
                style={styles.input} 
                placeholder="En az 6 karakter" 
                placeholderTextColor="#666"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? "eye" : "eye-off"} size={20} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Checkbox */}
            <View style={styles.checkboxContainer}>
              <TouchableOpacity onPress={() => setIsChecked(!isChecked)}>
                <MaterialCommunityIcons 
                  name={isChecked ? "checkbox-marked" : "checkbox-blank-outline"} 
                  size={24} color={isChecked ? "#9D00FF" : "#666"} 
                />
              </TouchableOpacity>
              <Text style={styles.checkboxText}>
                <Text style={{fontWeight: 'bold', color: 'white'}}>Kullanım Koşulları</Text> ve <Text style={{fontWeight: 'bold', color: 'white'}}>Gizlilik Politikası</Text>'nı okudum ve kabul ediyorum
              </Text>
            </View>

            {/* Kayıt Ol Butonu */}
            <TouchableOpacity style={{ marginTop: 30 }} onPress={handleSignUp} disabled={loading}>
              <LinearGradient
                colors={['#9D00FF', '#6B42FF']} 
                start={{x: 0, y: 0}} end={{x: 1, y: 0}}
                style={styles.signupButton}
              >
                {loading ? <ActivityIndicator color="white"/> : <Text style={styles.signupButtonText}>Kayıt Ol</Text>}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.footerLink}>
              <Text style={{color: '#888'}}>Zaten hesabın var mı? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.linkText}>Giriş Yap</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  header: { padding: 20 },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1C1C1E', justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  title: { fontSize: 32, fontWeight: 'bold', color: 'white', marginTop: 10 },
  subtitle: { fontSize: 16, color: '#888', marginTop: 8, marginBottom: 32 },
  form: { width: '100%' },
  label: { color: '#CCC', fontSize: 14, marginBottom: 8, marginTop: 16 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12, height: 56, paddingHorizontal: 16 },
  icon: { marginRight: 12 },
  input: { flex: 1, color: 'white', fontSize: 16 },
  checkboxContainer: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 24 },
  checkboxText: { color: '#888', fontSize: 13, marginLeft: 12, flex: 1, lineHeight: 20 },
  signupButton: { height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#9D00FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3 },
  signupButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  footerLink: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  linkText: { color: '#BA8AFF', fontWeight: 'bold' }
});