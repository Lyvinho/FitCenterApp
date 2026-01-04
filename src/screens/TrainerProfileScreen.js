import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, Image, TouchableOpacity, 
  ScrollView, StatusBar, Alert, ActivityIndicator 
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import colors from '../constants/colors';
import { signOut } from "firebase/auth";
import { collection, query, where, getDocs, doc, updateDoc, getDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { auth, db, storage } from "../../firebaseConfig";

export default function TrainerProfileScreen({ navigation }) {
  const [memberCount, setMemberCount] = useState(0);
  const [profileImage, setProfileImage] = useState(null);
  const [uploading, setUploading] = useState(false); // Yükleme durumu
  const [userData, setUserData] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (user) {
        // Hoca verilerini çek
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
          // Cache kırmak için sonuna tarih ekliyoruz
          const imgUrl = userDoc.data().profileImage;
          setProfileImage(imgUrl ? `${imgUrl}?t=${new Date().getTime()}` : null);
        }

        // Üye sayısını çek
        const q = query(collection(db, "users"), where("role", "==", "member"));
        const snapshot = await getDocs(q);
        setMemberCount(snapshot.size);
      }
    };
    fetchData();
  }, []);

  const pickImage = async () => {
    let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("İzin Gerekli", "Galeri izni vermelisiniz.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      await uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    setUploading(true); // Loading BAŞLA
    try {
      const user = auth.currentUser;
      const response = await fetch(uri);
      const blob = await response.blob();

      const storageRef = ref(storage, `profile_photos/${user.uid}.jpg`);

      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);

      // Firestore güncelle (Saf URL kaydedilir)
      await updateDoc(doc(db, "users", user.uid), {
        profileImage: downloadURL
      });

      // Ekranda göstermek için sonuna tarih ekle (Cache Busting)
      setProfileImage(`${downloadURL}?t=${new Date().getTime()}`);
      
      Alert.alert("Başarılı", "Profil fotoğrafınız güncellendi!");
    } catch (error) {
      console.error("Yükleme hatası:", error);
      Alert.alert("Hata", "Fotoğraf yüklenirken hata oluştu.");
    } finally {
      setUploading(false); // Loading BİTİR (Her durumda çalışır)
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.replace('Login');
    } catch (error) {
      console.error("Çıkış hatası:", error);
    }
  };

  const menuItems = [
    { id: '1', title: 'Hesap Ayarları', icon: 'account-cog', color: '#8E2DE2', target: 'TrainerSettings' },
    { id: '2', title: 'Bildirimler', icon: 'bell-ring', color: '#8E2DE2', target: 'TrainerNotifications' },
    { id: '3', title: 'Ödemeler', icon: 'credit-card', color: '#8E2DE2', target: 'TrainerPayments' },
    { id: '4', title: 'Yardım', icon: 'help-circle', color: '#8E2DE2', target: 'TrainerHelp' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ paddingRight: 10 }}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: profileImage || 'https://randomuser.me/api/portraits/men/85.jpg' }} 
              style={styles.avatar} 
            />
            {/* Loading Döndür veya Kamera Göster */}
            <TouchableOpacity style={styles.editIconBtn} onPress={pickImage} disabled={uploading}>
              {uploading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <MaterialCommunityIcons name="camera" size={20} color="white" />
              )}
            </TouchableOpacity>
          </View>
          
          <Text style={styles.trainerName}>{userData.name || 'Fatih Hoca'}</Text>
          <Text style={styles.trainerTitle}>Senior Antrenör</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <MaterialCommunityIcons name="account-group" size={24} color="#8E2DE2" style={{ marginRight: 8 }} />
              <Text style={styles.statText}>{memberCount} Aktif Üye</Text>
            </View>
          </View>
        </View>

        <View style={styles.menuContainer}>
          {menuItems.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.menuItem}
              onPress={() => item.target ? navigation.navigate(item.target) : console.log("Target yok")}
            >
              <View style={styles.menuLeft}>
                <View style={styles.iconBox}>
                   <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#555" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={20} color={colors.error} style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 20, alignItems: 'center', flexDirection: 'row' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: 'white', marginLeft: 10 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  profileSection: { alignItems: 'center', marginBottom: 32, marginTop: 10 },
  avatarContainer: { marginBottom: 16, position: 'relative' },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#1C1C1E' },
  editIconBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#8E2DE2', width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: colors.background },
  trainerName: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  trainerTitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 16 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1C1C1E', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 20, borderWidth: 1, borderColor: '#2C2C2E' },
  statItem: { flexDirection: 'row', alignItems: 'center' },
  statText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  menuContainer: { marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#1C1C1E', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#232836' },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(142, 45, 226, 0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuTitle: { color: 'white', fontSize: 16, fontWeight: '500' },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, borderRadius: 16, borderWidth: 1, borderColor: colors.error, backgroundColor: 'rgba(255, 68, 68, 0.05)' },
  logoutText: { color: colors.error, fontSize: 16, fontWeight: 'bold' },
});