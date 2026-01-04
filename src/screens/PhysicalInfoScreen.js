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
  Modal,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker'; // Resim seçmek için
import { doc, getDoc, setDoc } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function PhysicalInfoScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  
  // Form Verileri
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [targetZone, setTargetZone] = useState('');
  
  // Dropdown (Combobox) Verileri
  const [target, setTarget] = useState('Hedef seçiniz');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const targetOptions = [
    'Kilo Verme', 
    'Kas Kütlesi Artırma', 
    'Sıkılaşma', 
    'Bölgesel İncelme', 
    'Kondisyon Artırma',
    'Güç Kazanımı',
    'Esneklik & Mobilite'
  ];

  // Fotoğraflar
  const [photos, setPhotos] = useState({
    front: null,
    side: null,
    back: null
  });

  // --- 1. MEVCUT VERİYİ ÇEK ---
  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (user) {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          const data = docSnap.data().physicalInfo || {};
          setHeight(data.height || '');
          setWeight(data.weight || '');
          setTarget(data.target || 'Hedef seçiniz');
          setTargetZone(data.targetZone || '');
          setPhotos(data.photos || { front: null, side: null, back: null });
        }
      }
    };
    fetchData();
  }, []);

  // --- 2. FOTOĞRAF SEÇME ---
  const pickImage = async (type) => {
    // İzin iste
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert("İzin Gerekli", "Fotoğraf seçmek için galeri izni vermelisiniz.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.5, // Boyut çok şişmesin
    });

    if (!result.canceled) {
      setPhotos(prev => ({ ...prev, [type]: result.assets[0].uri }));
    }
  };

  // --- 3. KAYDETME ---
  const handleSave = async () => {
    setLoading(true);
    try {
      const user = auth.currentUser;
      if (!user) return;

      // Firestore'a "physicalInfo" objesi olarak kaydediyoruz
      await setDoc(doc(db, "users", user.uid), {
        physicalInfo: {
          height,
          weight,
          target,
          targetZone,
          photos, // Not: Gerçek projede resimler Storage'a yüklenip URL'si buraya yazılır. Şimdilik lokal URI tutuyoruz.
          updatedAt: new Date()
        }
      }, { merge: true }); // Diğer bilgileri silmeden birleştir

      Alert.alert("Başarılı", "Fiziksel bilgileriniz güncellendi! 💪");
    } catch (error) {
      console.error(error);
      Alert.alert("Hata", "Kaydedilirken bir sorun oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fiziksel Bilgiler</Text>
        <View style={{width: 40}} /> 
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* --- BOY & KİLO INPUTLARI --- */}
        <View style={styles.row}>
          <View style={styles.metricCard}>
            <Text style={styles.label}>Boy (cm)</Text>
            <TextInput 
              style={styles.inputBig} 
              placeholder="175" 
              placeholderTextColor="#555"
              keyboardType="numeric"
              maxLength={3}
              value={height}
              onChangeText={setHeight}
            />
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.label}>Kilo (kg)</Text>
            <TextInput 
              style={styles.inputBig} 
              placeholder="70" 
              placeholderTextColor="#555"
              keyboardType="numeric"
              maxLength={3}
              value={weight}
              onChangeText={setWeight}
            />
          </View>
        </View>

        {/* --- ANTRENMAN HEDEFİ (CUSTOM DROPDOWN) --- */}
        <Text style={styles.sectionLabel}>Antrenman Hedefi</Text>
        <TouchableOpacity 
          style={styles.dropdownButton} 
          onPress={() => setIsDropdownOpen(true)}
        >
          <Text style={[styles.dropdownText, target === 'Hedef seçiniz' && {color: '#888'}]}>
            {target}
          </Text>
          <Ionicons name="chevron-down" size={20} color="white" />
        </TouchableOpacity>

        {/* --- HEDEFLENEN BÖLGE --- */}
        <Text style={styles.sectionLabel}>Hedeflenen Bölge</Text>
        <TextInput 
          style={styles.textInput} 
          placeholder="Örn: Karın, bacak, kol..." 
          placeholderTextColor="#555"
          value={targetZone}
          onChangeText={setTargetZone}
        />

        {/* --- FORM FOTOĞRAFLARI --- */}
        <Text style={styles.sectionLabel}>Form Fotoğrafları</Text>
        <View style={styles.photoContainer}>
          
          {/* Önden */}
          <TouchableOpacity style={styles.photoBox} onPress={() => pickImage('front')}>
            {photos.front ? (
              <Image source={{ uri: photos.front }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <MaterialCommunityIcons name="camera" size={24} color="#888" />
                <Text style={styles.photoText}>Önden</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Yandan */}
          <TouchableOpacity style={styles.photoBox} onPress={() => pickImage('side')}>
            {photos.side ? (
              <Image source={{ uri: photos.side }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <MaterialCommunityIcons name="camera" size={24} color="#888" />
                <Text style={styles.photoText}>Yandan</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Arkadan */}
          <TouchableOpacity style={styles.photoBox} onPress={() => pickImage('back')}>
            {photos.back ? (
              <Image source={{ uri: photos.back }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <MaterialCommunityIcons name="camera" size={24} color="#888" />
                <Text style={styles.photoText}>Arkadan</Text>
              </View>
            )}
          </TouchableOpacity>

        </View>
        <Text style={styles.hintText}>Fotoğraflar sadece ilerleme takibi için kullanılır</Text>

        {/* --- KAYDET BUTONU --- */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
           {loading ? <ActivityIndicator color="white" /> : <Text style={styles.saveButtonText}>Bilgileri Güncelle</Text>}
        </TouchableOpacity>

        <View style={{height: 50}} />
      </ScrollView>

      {/* --- DROPDOWN MODAL --- */}
      <Modal visible={isDropdownOpen} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setIsDropdownOpen(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Hedef Seçiniz</Text>
            {targetOptions.map((option) => (
              <TouchableOpacity 
                key={option} 
                style={styles.modalItem} 
                onPress={() => {
                  setTarget(option);
                  setIsDropdownOpen(false);
                }}
              >
                <Text style={[styles.modalItemText, target === option && {color: colors.primary}]}>
                  {option}
                </Text>
                {target === option && <Ionicons name="checkmark" size={20} color={colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#232836' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  backBtn: { padding: 5 },
  content: { padding: 20 },

  // Boy & Kilo
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  metricCard: { width: '48%', backgroundColor: '#151925', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#2C2C2E' },
  label: { color: '#888', fontSize: 12, marginBottom: 8 },
  inputBig: { color: 'white', fontSize: 24, fontWeight: 'bold' },

  // Genel Inputlar
  sectionLabel: { color: '#BBB', fontSize: 14, marginBottom: 10, marginTop: 10 },
  textInput: { backgroundColor: '#151925', color: 'white', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#2C2C2E', fontSize: 14 },
  
  // Dropdown
  dropdownButton: { 
    backgroundColor: '#151925', borderRadius: 12, padding: 16, 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: '#2C2C2E'
  },
  dropdownText: { color: 'white', fontSize: 14 },

  // Fotoğraflar
  photoContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  photoBox: { 
    width: '31%', aspectRatio: 3/4, backgroundColor: '#151925', 
    borderRadius: 12, borderWidth: 1, borderColor: '#2C2C2E', 
    borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center',
    overflow: 'hidden'
  },
  photoPlaceholder: { alignItems: 'center' },
  photoText: { color: '#666', fontSize: 12, marginTop: 8 },
  photo: { width: '100%', height: '100%', resizeMode: 'cover' },
  hintText: { textAlign: 'center', color: '#555', fontSize: 11, marginTop: 12, marginBottom: 24 },

  // Buton
  saveButton: { backgroundColor: colors.primary || '#2E64E5', borderRadius: 12, padding: 18, alignItems: 'center' },
  saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#1C1C1E', borderRadius: 20, padding: 20 },
  modalTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  modalItem: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#333', flexDirection: 'row', justifyContent: 'space-between' },
  modalItemText: { color: '#DDD', fontSize: 16 },
});