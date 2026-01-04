import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  ActivityIndicator, StatusBar, ScrollView, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function TrainerDietScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Pazartesi');
  
  // Haftalık Plan Yapısı (Her gün için 4 öğün)
  const initialPlan = {
    Pazartesi: {}, Salı: {}, Çarşamba: {}, Perşembe: {}, Cuma: {}, Cumartesi: {}, Pazar: {}
  };
  
  const [dietPlan, setDietPlan] = useState(initialPlan);

  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const meals = ['Kahvaltı', 'Öğle Yemeği', 'Akşam Yemeği', 'Ara Öğün'];

  // 🔥 1. MEVCUT GENEL DİYETİ ÇEK
  useEffect(() => {
    const fetchGeneralDiet = async () => {
      try {
        const docRef = doc(db, 'diets', 'GENEL_DIYET');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists() && docSnap.data().weeklyPlan) {
          // Mevcut veriyi state'e yükle (Eksik gün varsa initialPlan ile birleştir)
          setDietPlan(prev => ({ ...initialPlan, ...docSnap.data().weeklyPlan }));
        }
      } catch (error) {
        console.error("Genel diyet çekilemedi:", error);
        Alert.alert("Hata", "Mevcut program yüklenirken sorun oluştu.");
      } finally {
        setLoading(false);
      }
    };
    fetchGeneralDiet();
  }, []);

  // 🔥 2. DEĞİŞİKLİKLERİ KAYDET
  const saveGeneralDiet = async () => {
    setSaveLoading(true);
    try {
      await setDoc(doc(db, 'diets', 'GENEL_DIYET'), {
        weeklyPlan: dietPlan,
        updatedAt: serverTimestamp(),
        type: 'general'
      });
      Alert.alert("Başarılı! ✅", "Genel diyet listesi tüm üyeler için güncellendi.");
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      Alert.alert("Hata", "Kaydedilemedi.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Input Değişikliği (İç içe obje güncelleme)
  const handleInputChange = (meal, field, value) => {
    setDietPlan(prevPlan => ({
      ...prevPlan,
      [selectedDay]: {
        ...prevPlan[selectedDay],
        [meal]: {
          ...prevPlan[selectedDay]?.[meal],
          [field]: value
        }
      }
    }));
  };

  if (loading) {
    return (
      <View style={[styles.container, {justifyContent:'center', alignItems:'center'}]}>
        <ActivityIndicator size="large" color="#4CAF50" />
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
        <Text style={styles.headerTitle}>Genel Diyet Programı</Text>
        <TouchableOpacity style={styles.saveIconBtn} onPress={saveGeneralDiet} disabled={saveLoading}>
           {saveLoading ? <ActivityIndicator color="white" size="small" /> : <Ionicons name="save-outline" size={24} color="white" />}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.content}>
          
          <Text style={styles.infoText}>
            Burada yapacağınız değişiklikler, özel diyeti olmayan <Text style={{fontWeight:'bold', color:'#4CAF50'}}>TÜM ÜYELER</Text> için geçerli olacaktır.
          </Text>

          {/* GÜN SEÇİMİ */}
          <View style={{ height: 50, marginBottom: 20 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {days.map(day => (
                <TouchableOpacity 
                  key={day} 
                  style={[styles.dayTab, selectedDay === day && styles.dayTabActive]}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text style={[styles.dayText, selectedDay === day && styles.dayTextActive]}>{day}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* ÖĞÜN EDİTÖRLERİ */}
          {meals.map((meal) => {
            const currentData = dietPlan[selectedDay]?.[meal] || { food: '', cal: '' };
            
            return (
              <View key={meal} style={styles.mealCard}>
                <View style={styles.mealHeader}>
                   <MaterialCommunityIcons 
                      name={meal === 'Kahvaltı' ? 'coffee' : meal === 'Ara Öğün' ? 'food-apple' : 'food-drumstick'} 
                      size={20} color="#FFAE00" 
                   />
                   <Text style={styles.mealTitle}>{meal}</Text>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder={`${meal} içeriği... (Örn: 2 Yumurta, Peynir)`}
                  placeholderTextColor="#666"
                  multiline
                  value={currentData.food}
                  onChangeText={(text) => handleInputChange(meal, 'food', text)}
                />

                <View style={styles.calInputContainer}>
                   <Text style={{color:'#888', marginRight:10}}>Kalori:</Text>
                   <TextInput
                      style={styles.calInput}
                      placeholder="0"
                      placeholderTextColor="#666"
                      keyboardType="numeric"
                      value={currentData.cal}
                      onChangeText={(text) => handleInputChange(meal, 'cal', text)}
                   />
                   <Text style={{color:'#888', marginLeft:5}}>kcal</Text>
                </View>
              </View>
            );
          })}
          
          <TouchableOpacity style={styles.bigSaveBtn} onPress={saveGeneralDiet} disabled={saveLoading}>
             {saveLoading ? <ActivityIndicator color="white" /> : <Text style={styles.saveBtnText}>Tüm Haftayı Kaydet</Text>}
          </TouchableOpacity>

          <View style={{height: 50}} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: '#232836' },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12 },
  saveIconBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: '#4CAF50', borderRadius: 12 },
  
  content: { padding: 20 },
  infoText: { color: '#888', fontSize: 13, marginBottom: 20, backgroundColor: 'rgba(76, 175, 80, 0.1)', padding: 10, borderRadius: 8 },

  dayTab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#1C1C1E', marginRight: 10, borderWidth: 1, borderColor: '#333', justifyContent:'center' },
  dayTabActive: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  dayText: { color: '#888', fontWeight: 'bold' },
  dayTextActive: { color: 'white' },

  mealCard: { backgroundColor: '#1C1C1E', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333' },
  mealHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  mealTitle: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 10 },
  
  input: { backgroundColor: '#090C16', color: 'white', padding: 12, borderRadius: 10, minHeight: 60, textAlignVertical: 'top', marginBottom: 10, borderWidth: 1, borderColor: '#2C2C2E' },
  
  calInputContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  calInput: { backgroundColor: '#090C16', color: 'white', padding: 8, borderRadius: 8, width: 60, textAlign: 'center', borderWidth: 1, borderColor: '#2C2C2E' },

  bigSaveBtn: { backgroundColor: '#4CAF50', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});