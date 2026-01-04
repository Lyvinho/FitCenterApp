import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  TextInput,
  ScrollView,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, setDoc } from 'firebase/firestore'; 
import { db, auth } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function TrainerWorkoutCreateScreen({ route, navigation }) {
  const { member } = route.params || {};
  
  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const [selectedDay, setSelectedDay] = useState('Pazartesi');
  const [loading, setLoading] = useState(false);

  // Initial program data structure
  const [programData, setProgramData] = useState({
    'Pazartesi': '',
    'Salı': '',
    'Çarşamba': '',
    'Perşembe': '',
    'Cuma': '',
    'Cumartesi': '',
    'Pazar': '',
  });

  // Handle text change for the selected day's workout
  const handleWorkoutChange = (text) => {
    setProgramData(prev => ({
      ...prev,
      [selectedDay]: text
    }));
  };

  // --- FIREBASE SAVE FUNCTION ---
  const handleSave = async () => {
    if (!member?.id) {
      Alert.alert("Hata", "Üye bilgisi bulunamadı!");
      return;
    }

    setLoading(true);

    try {
      // Save to 'programs' collection with the member's ID as the document ID.
      // This matches the logic in MemberHome.js which listens to 'programs/{user.uid}'.
      await setDoc(doc(db, "programs", member.id), {
        ...programData, // Saves fields like 'Pazartesi': 'Chest Press...', 'Salı': 'Rest', etc.
        assignedTo: member.id,
        assignedBy: auth.currentUser.uid,
        updatedAt: new Date(),
        memberName: member.name
      });

      setLoading(false);
      Alert.alert("Başarılı", `${member.name} için program kaydedildi! ✅`, [
        { text: "Tamam", onPress: () => navigation.goBack() }
      ]);

    } catch (error) {
      setLoading(false);
      console.error("Program kaydetme hatası:", error);
      Alert.alert("Hata", "Program kaydedilemedi.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kişiye Özel Program Yaz</Text>
        <View style={{width: 40}} /> 
      </View>
      
      {/* Member Name Info */}
      <View style={styles.memberInfo}>
        <Text style={styles.memberLabel}>Üye:</Text>
        <Text style={styles.memberName}>{member?.name || 'Seçili Üye Yok'}</Text>
      </View>

      {/* Days Selector */}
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

      {/* Workout Input Area */}
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.inputLabel}>{selectedDay} Günü İçin Program:</Text>
          
          <TextInput 
            style={styles.inputArea}
            multiline
            placeholder={`${selectedDay} antrenmanını buraya yazın... (Örn: Bench Press 3x12, Squat 4x10)`}
            placeholderTextColor="#555"
            value={programData[selectedDay]}
            onChangeText={handleWorkoutChange}
          />
          
          <View style={{ height: 100 }} /> 
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <LinearGradient
            colors={['#00D05E', '#00B050']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.saveButton}
          >
            {loading ? (
                <ActivityIndicator color="black" />
            ) : (
                <Text style={styles.saveButtonText}>Programı Kaydet ve Gönder</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#232836' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  iconBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  
  memberInfo: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 10 },
  memberLabel: { color: '#888', marginRight: 10, fontSize: 16 },
  memberName: { color: 'white', fontWeight: 'bold', fontSize: 18 },

  daysContainer: { paddingHorizontal: 16, alignItems: 'center' },
  dayButton: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#1C1C1E', marginRight: 10, borderWidth: 1, borderColor: '#333' },
  dayButtonActive: { backgroundColor: '#00D05E', borderColor: '#00D05E' },
  dayText: { color: '#888', fontWeight: 'bold' },
  dayTextActive: { color: 'black' },
  
  content: { padding: 20 },
  inputLabel: { color: '#BBB', fontSize: 14, marginBottom: 12 },
  inputArea: { 
    backgroundColor: '#1C1C1E', 
    color: 'white', 
    borderRadius: 16, 
    padding: 20, 
    fontSize: 16, 
    borderWidth: 1, 
    borderColor: '#333', 
    minHeight: 200, 
    textAlignVertical: 'top' 
  },
  
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: '#232836' },
  saveButton: { height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  saveButtonText: { color: 'black', fontSize: 16, fontWeight: 'bold' }
});