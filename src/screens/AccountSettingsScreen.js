import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  ScrollView, 
  StatusBar, 
  Alert, 
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { doc, getDoc, updateDoc } from 'firebase/firestore'; 
import { updatePassword } from 'firebase/auth'; 
// 🔥 1. EKLENDİ: Storage fonksiyonları
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; 
import { auth, db, storage } from '../../firebaseConfig'; // storage eklendi
import colors from '../constants/colors';

export default function AccountSettingsScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState({ name: '', email: '', phone: '', photo: null });
  
  // Yeni seçilen fotoğrafı ayırt etmek için ayrı bir state tutuyoruz
  const [newPhotoUri, setNewPhotoUri] = useState(null);

  // Şifre Değiştirme State'leri
  const [modalVisible, setModalVisible] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Verileri Çek
  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (user) {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserData({
            name: data.name || '',
            email: user.email || '',
            phone: data.phone || '',
            photo: data.profileImage || null 
          });
        }
      }
    };
    fetchUser();
  }, []);

  // Fotoğraf Seç
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) {
      // Hem ekranda göstermek için userData'yı güncelle
      // Hem de yüklenecek dosya olduğunu bilmek için newPhotoUri'yi set et
      const uri = result.assets[0].uri;
      setNewPhotoUri(uri);
      setUserData({ ...userData, photo: uri });
    }
  };

  // 🔥 2. EKLENDİ: Fotoğrafı Cloud'a Yükleme Fonksiyonu
 // --- YENİ VE GÜÇLÜ UPLOAD FONKSİYONU ---
  const uploadImage = async (uri) => {
    setLoading(true); // Loading'i burada da tetikleyebiliriz
    
    // 1. Resmi XMLHttpRequest ile Blob'a çevir (fetch yerine bu daha kararlıdır)
    const blob = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function () {
        resolve(xhr.response);
      };
      xhr.onerror = function (e) {
        console.log(e);
        reject(new TypeError("Network request failed"));
      };
      xhr.responseType = "blob";
      xhr.open("GET", uri, true);
      xhr.send(null);
    });

    try {
      const user = auth.currentUser;
      // Dosya yolu
      const storageRef = ref(storage, `profile_photos/${user.uid}.jpg`);
      
      // 2. Metadata ekle (İçerik tipini belirtmek bazen unknown hatasını çözer)
      const metadata = {
        contentType: 'image/jpeg',
      };

      // 3. Yükle
      await uploadBytes(storageRef, blob, metadata);
      
      // Blob'u kapat (Hafıza temizliği)
      blob.close();

      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;

    } catch (error) {
      console.error("Upload Hatası Detaylı:", error);
      throw error; // Hatayı yukarı fırlat ki handleSave yakalasın
    }
  };

  // Profil Bilgilerini Kaydet
  const handleSave = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      let finalPhotoUrl = userData.photo;

      // 🔥 3. GÜNCELLENDİ: Eğer yeni fotoğraf seçildiyse önce onu yükle
      if (newPhotoUri) {
        finalPhotoUrl = await uploadImage(newPhotoUri);
      }

      await updateDoc(doc(db, "users", user.uid), {
        name: userData.name,
        phone: userData.phone,
        profileImage: finalPhotoUrl // Storage URL'sini kaydet
      });
      
      Alert.alert("Başarılı", "Bilgilerin güncellendi! ✅");
      setNewPhotoUri(null); // Yükleme bitti, sıfırla

    } catch (error) {
      console.error(error);
      Alert.alert("Hata", "Güncelleme yapılamadı: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Şifre Güncelleme Fonksiyonu
  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      Alert.alert("Hata", "Şifre en az 6 karakter olmalıdır.");
      return;
    }

    setPasswordLoading(true);
    try {
      const user = auth.currentUser;
      if (user) {
        await updatePassword(user, newPassword);
        Alert.alert("Başarılı", "Şifreniz başarıyla değiştirildi! 🔒");
        setModalVisible(false); 
        setNewPassword(''); 
      }
    } catch (error) {
      console.log(error);
      if (error.code === 'auth/requires-recent-login') {
        Alert.alert("Güvenlik Uyarısı", "Bu işlem için oturumunuzun yeni olması gerekiyor. Lütfen çıkış yapıp tekrar giriş yapın.");
      } else {
        Alert.alert("Hata", "Şifre değiştirilemedi: " + error.message);
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090C16" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hesap Ayarları</Text>
        <View style={{width: 24}} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Profil Resmi */}
        <View style={styles.avatarContainer}>
          <Image 
            source={{ uri: userData.photo || 'https://randomuser.me/api/portraits/men/32.jpg' }} 
            style={styles.avatar} 
          />
          <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
            <Ionicons name="camera" size={20} color="black" />
          </TouchableOpacity>
        </View>

        {/* Formlar */}
        <Text style={styles.label}>Ad Soyad</Text>
        <View style={styles.inputBox}>
          <TextInput 
            style={styles.input} 
            value={userData.name} 
            onChangeText={(text) => setUserData({...userData, name: text})}
            placeholderTextColor="#666"
          />
          <Ionicons name="person" size={20} color="#666" />
        </View>

        <Text style={styles.label}>E-posta</Text>
        <View style={[styles.inputBox, {opacity: 0.7}]}>
          <TextInput 
            style={styles.input} 
            value={userData.email} 
            editable={false} 
            placeholderTextColor="#666"
          />
          <Ionicons name="mail" size={20} color="#666" />
        </View>

        <Text style={styles.label}>Telefon</Text>
        <View style={styles.inputBox}>
          <TextInput 
            style={styles.input} 
            value={userData.phone} 
            onChangeText={(text) => setUserData({...userData, phone: text})}
            placeholder="+90 555 ..." 
            keyboardType="phone-pad"
            placeholderTextColor="#666"
          />
          <Ionicons name="call" size={20} color="#666" />
        </View>

        {/* Şifre Değiştir Butonu */}
        <Text style={styles.label}>Şifre Değiştir</Text>
        <TouchableOpacity 
          style={styles.inputBox} 
          onPress={() => setModalVisible(true)}
        >
          <Text style={[styles.input, {color: '#888', paddingTop: 3}]}>••••••••</Text>
          <Ionicons name="create-outline" size={24} color="#00C2FF" />
        </TouchableOpacity>

        {/* Kaydet Butonu */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
          {loading ? <ActivityIndicator color="black" /> : <Text style={styles.saveBtnText}>Değişiklikleri Kaydet</Text>}
        </TouchableOpacity>

      </ScrollView>

      {/* --- ŞİFRE DEĞİŞTİRME MODALI --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Şifre Belirle</Text>
            <Text style={styles.modalSubTitle}>Lütfen hesabınız için yeni bir şifre girin.</Text>
            
            <View style={styles.modalInputBox}>
              <Ionicons name="lock-closed" size={20} color="#888" style={{marginRight: 10}} />
              <TextInput 
                style={styles.modalInput}
                placeholder="Yeni şifreniz"
                placeholderTextColor="#666"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalBtn, {backgroundColor: '#333'}]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnText}>Vazgeç</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.modalBtn, {backgroundColor: '#00C2FF'}]} 
                onPress={handleChangePassword}
                disabled={passwordLoading}
              >
                {passwordLoading ? (
                  <ActivityIndicator color="black" size="small" />
                ) : (
                  <Text style={[styles.modalBtnText, {color: 'black'}]}>Güncelle</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  content: { padding: 20, alignItems: 'center' },
  
  avatarContainer: { marginBottom: 30, position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#232836' },
  cameraBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#00C2FF', width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },

  label: { alignSelf: 'flex-start', color: '#BBB', fontSize: 14, marginBottom: 8, marginTop: 12 },
  inputBox: { flexDirection: 'row', backgroundColor: '#151925', width: '100%', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#2C2C2E' },
  input: { flex: 1, color: 'white', fontSize: 16 },

  saveButton: { backgroundColor: '#00E0FF', width: '100%', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 40 },
  saveBtnText: { color: 'black', fontWeight: 'bold', fontSize: 16 },

  // Modal Stilleri
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#1C1C1E', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#333' },
  modalTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  modalSubTitle: { color: '#888', fontSize: 14, marginBottom: 20, textAlign: 'center' },
  modalInputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#090C16', borderRadius: 12, paddingHorizontal: 16, height: 50, marginBottom: 24, borderWidth: 1, borderColor: '#333' },
  modalInput: { flex: 1, color: 'white', fontSize: 16 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalBtn: { flex: 1, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginHorizontal: 6 },
  modalBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});