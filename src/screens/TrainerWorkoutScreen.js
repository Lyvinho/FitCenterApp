import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  ScrollView, Alert, ActivityIndicator, StatusBar, KeyboardAvoidingView, Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function TrainerWorkoutScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  
  // Günler
  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const [selectedDay, setSelectedDay] = useState('Pazartesi');

  // Program State'i (Her gün için metin tutar)
  const [program, setProgram] = useState({
    Pazartesi: '', Salı: '', Çarşamba: '', Perşembe: '', Cuma: '', Cumartesi: '', Pazar: ''
  });

  // Metin Değişince
  const handleChange = (text) => {
    setProgram(prev => ({ ...prev, [selectedDay]: text }));
  };

  // Firebase'e Kaydet
  const handleSave = async () => {
    setLoading(true);
    try {
      // 'programs' koleksiyonunda 'general' adında sabit bir dökümana yazıyoruz
      await setDoc(doc(db, 'programs', 'general'), {
        ...program,
        updatedAt: serverTimestamp(),
        title: "Genel Haftalık Program"
      });

      Alert.alert("Başarılı", "Haftalık program tüm üyeler için güncellendi! 📢");
      setLoading(false);
    } catch (error) {
      console.error(error);
      Alert.alert("Hata", "Kaydedilirken bir sorun oluştu.");
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Genel Program Yönetimi</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? <ActivityIndicator color="#00D05E" /> : <Ionicons name="checkmark" size={28} color="#00D05E" />}
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Ionicons name="information-circle" size={20} color="#2E64E5" />
        <Text style={styles.infoText}>Buraya yazdıklarınız TÜM ÜYELERİN "Egzersiz" ekranında görünür.</Text>
      </View>

      {/* GÜN SEÇİCİ */}
      <View style={{ height: 60 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysContainer}>
          {days.map((day) => (
            <TouchableOpacity 
              key={day} 
              style={[styles.dayButton, selectedDay === day && styles.dayButtonActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.dayText, selectedDay === day && styles.dayTextActive]}>{day}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* İÇERİK EDİTÖRÜ */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.label}>{selectedDay} Antrenmanı</Text>
            
            <TextInput
              style={styles.textArea}
              placeholder={`Örn: \n- 3x12 Bench Press\n- 4x10 Squat\n- 20dk Kardiyo`}
              placeholderTextColor="#666"
              multiline
              textAlignVertical="top"
              value={program[selectedDay]}
              onChangeText={handleChange}
            />
            
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Yayına Al</Text>
            </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: '#232836' },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  
  infoBox: { flexDirection: 'row', backgroundColor: 'rgba(46, 100, 229, 0.1)', margin: 20, padding: 12, borderRadius: 12, alignItems: 'center' },
  infoText: { color: '#2E64E5', marginLeft: 10, fontSize: 13, flex: 1 },

  daysContainer: { paddingHorizontal: 16, alignItems: 'center' },
  dayButton: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#1C1C1E', marginRight: 10, borderWidth: 1, borderColor: '#333' },
  dayButtonActive: { backgroundColor: '#2E64E5', borderColor: '#2E64E5' },
  dayText: { color: '#888', fontWeight: 'bold' },
  dayTextActive: { color: 'white' },

  content: { padding: 20 },
  label: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  textArea: { backgroundColor: '#1C1C1E', color: 'white', borderRadius: 16, padding: 20, minHeight: 300, fontSize: 16, borderWidth: 1, borderColor: '#333' },
  
  saveButton: { backgroundColor: '#2E64E5', marginTop: 24, padding: 18, borderRadius: 16, alignItems: 'center' },
  saveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});