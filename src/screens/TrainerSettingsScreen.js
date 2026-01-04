import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, 
  TextInput, StatusBar, Alert, ActivityIndicator 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../constants/colors';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { updatePassword, updateEmail, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { auth, db } from '../../firebaseConfig'; 

export default function TrainerSettingsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  // Form Verileri
  const [name, setName] = useState('');
  const [surname, setSurname] = useState(''); // Genelde 'name' içinde ad soyad beraber tutulur ama ayrı istedin
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Türkiye'); // Veritabanında yoksa varsayılan
  
  // Şifre Verileri
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  // 1. MEVCUT BİLGİLERİ ÇEK
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const user = auth.currentUser;
        if (user) {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data();
            // İsim Soyisim Ayırma (Eğer veritabanında 'name' tek parça ise)
            const fullName = data.name || '';
            const parts = fullName.split(' ');
            if (parts.length > 1) {
                setSurname(parts.pop()); // Son kelime soyad
                setName(parts.join(' ')); // Geri kalanı ad
            } else {
                setName(fullName);
            }

            setEmail(user.email); // Email Auth'dan gelir
            setPhone(data.phone || '');
            if(data.country) setCountry(data.country);
          }
        }
      } catch (error) {
        console.error("Veri çekme hatası:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, []);

  // 2. KAYDETME FONKSİYONU
  const handleSave = async () => {
    setSaveLoading(true);
    const user = auth.currentUser;

    try {
      // A) Profil Bilgilerini Güncelle (Firestore)
      const fullName = `${name.trim()} ${surname.trim()}`;
      await updateDoc(doc(db, 'users', user.uid), {
        name: fullName,
        phone: phone,
        country: country
      });

      // B) Şifre Değiştirme (Eğer girildiyse)
      if (newPass.length > 0) {
        if (currentPass.length === 0) {
          Alert.alert("Hata", "Şifre değiştirmek için mevcut şifrenizi girmelisiniz.");
          setSaveLoading(false);
          return;
        }
        
        // Önce yeniden kimlik doğrulama gerekir
        const credential = EmailAuthProvider.credential(user.email, currentPass);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPass);
        Alert.alert("Başarılı", "Şifreniz güncellendi!");
        setCurrentPass('');
        setNewPass('');
      }

      Alert.alert("Başarılı", "Hesap bilgileriniz güncellendi! ✅");
      // navigation.goBack(); // İstersen kaydettikten sonra geri atabilirsin

    } catch (error) {
      console.error("Güncelleme hatası:", error);
      Alert.alert("Hata", error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, {justifyContent:'center', alignItems:'center'}]}>
        <ActivityIndicator size="large" color="#6B42FF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hesap Ayarları</Text>
        <View style={{width: 40}} /> 
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* --- KİŞİSEL BİLGİLER --- */}
        <Text style={styles.sectionTitle}>Kişisel Bilgiler</Text>
        
        {/* Ad */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ad</Text>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Adınız" placeholderTextColor="#666" />
          </View>
        </View>

        {/* Soyad */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Soyad</Text>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} value={surname} onChangeText={setSurname} placeholder="Soyadınız" placeholderTextColor="#666" />
          </View>
        </View>

        {/* E-posta (Genelde değiştirilmez, disabled yaptık) */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-posta</Text>
          <View style={[styles.inputContainer, { opacity: 0.5 }]}>
            <TextInput style={styles.input} value={email} editable={false} />
            <Ionicons name="lock-closed" size={16} color="#666" />
          </View>
        </View>

        {/* Telefon */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Telefon</Text>
          <View style={styles.inputContainer}>
            <TextInput 
              style={styles.input} value={phone} onChangeText={setPhone} 
              keyboardType="phone-pad" placeholder="05XX XXX XX XX" placeholderTextColor="#666" 
            />
          </View>
        </View>

        {/* Ülke */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Ülke</Text>
          <View style={styles.inputContainer}>
            <TextInput style={styles.input} value={country} onChangeText={setCountry} placeholderTextColor="#666" />
            <MaterialCommunityIcons name="chevron-down" size={20} color="white" />
          </View>
        </View>

        {/* --- GÜVENLİK --- */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Güvenlik (Şifre Değiştir)</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mevcut Şifre</Text>
          <View style={styles.inputContainer}>
            <TextInput 
              style={styles.input} value={currentPass} onChangeText={setCurrentPass} 
              secureTextEntry={!showCurrentPass} placeholder="********" placeholderTextColor="#666" 
            />
            <TouchableOpacity onPress={() => setShowCurrentPass(!showCurrentPass)}>
              <MaterialCommunityIcons name={showCurrentPass ? "eye" : "eye-off"} size={20} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Yeni Şifre</Text>
          <View style={styles.inputContainer}>
            <TextInput 
              style={styles.input} value={newPass} onChangeText={setNewPass} 
              secureTextEntry={!showNewPass} placeholder="********" placeholderTextColor="#666" 
            />
            <TouchableOpacity onPress={() => setShowNewPass(!showNewPass)}>
              <MaterialCommunityIcons name={showNewPass ? "eye" : "eye-off"} size={20} color="#888" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* KAYDET BUTONU */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saveLoading}>
          {saveLoading ? <ActivityIndicator color="white" /> : <Text style={styles.saveButtonText}>Değişiklikleri Kaydet</Text>}
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#232836' },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  content: { padding: 20 },
  sectionTitle: { color: 'white', fontSize: 16, fontWeight: 'bold', marginBottom: 16, marginTop: 8 },
  inputGroup: { marginBottom: 16 },
  label: { color: 'white', fontSize: 14, marginBottom: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12, paddingHorizontal: 16, height: 56, borderWidth: 1, borderColor: '#333' },
  input: { flex: 1, color: 'white', fontSize: 16 },
  footer: { position: 'absolute', bottom: 20, left: 20, right: 20 },
  saveButton: { backgroundColor: '#6B42FF', height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#6B42FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  saveButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});