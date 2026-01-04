import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, 
  ActivityIndicator, StatusBar, ScrollView, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function TrainerMemberDietCreateScreen({ route, navigation }) {
  // Önceki sayfadan gelen üye bilgisini alıyoruz
  const { member } = route.params || {};

  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Pazartesi');
  
  // Haftalık Plan Yapısı
  const initialPlan = {
    Pazartesi: {}, Salı: {}, Çarşamba: {}, Perşembe: {}, Cuma: {}, Cumartesi: {}, Pazar: {}
  };
  
  const [dietPlan, setDietPlan] = useState(initialPlan);

  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  // MemberHome.js bu isimleri bekliyor, aynısı olmalı:
  const meals = ['Kahvaltı', 'Öğle Yemeği', 'Akşam Yemeği', 'Ara Öğün'];

  // Input Değişikliği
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

  // 🔥 KAYDETME FONKSİYONU (Kişiye Özel)
  const saveMemberDiet = async () => {
    if (!member?.id) {
      Alert.alert("Hata", "Üye bilgisi bulunamadı!");
      return;
    }

    setLoading(true);
    try {
      // Üyenin ID'si ile kaydediyoruz ki kendi ekranında görsün
      await setDoc(doc(db, 'diets', member.id), {
        weeklyPlan: dietPlan, // MemberHome bunu okuyor
        updatedAt: serverTimestamp(),
        assignedBy: auth.currentUser.uid,
        memberName: member.name,
        type: 'personal'
      });

      Alert.alert(
        "Başarılı! 🥗", 
        `${member.name} için özel diyet listesi oluşturuldu.`,
        [{ text: "Tamam", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      Alert.alert("Hata", "Kaydedilemedi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kişiye Özel Diyet Yaz</Text>
        <View style={{width: 40}} /> 
      </View>

      {/* ÜYE BİLGİSİ */}
      <View style={styles.memberInfo}>
         <Text style={{color:'#888', fontSize:14}}>Seçilen Üye:</Text>
         <Text style={{color:'white', fontSize:18, fontWeight:'bold'}}>{member?.name || 'Bilinmiyor'}</Text>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
        <ScrollView contentContainerStyle={styles.content}>
          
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
                  placeholder={`${meal} menüsü...`}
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
          
          <TouchableOpacity style={styles.bigSaveBtn} onPress={saveMemberDiet} disabled={loading}>
             {loading ? <ActivityIndicator color="white" /> : <Text style={styles.saveBtnText}>Kaydet ve Gönder</Text>}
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
  
  memberInfo: { padding: 20, paddingBottom: 0, flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  content: { padding: 20 },

  dayTab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#1C1C1E', marginRight: 10, borderWidth: 1, borderColor: '#333', justifyContent:'center' },
  dayTabActive: { backgroundColor: '#5856D6', borderColor: '#5856D6' }, // Mor renk
  dayText: { color: '#888', fontWeight: 'bold' },
  dayTextActive: { color: 'white' },

  mealCard: { backgroundColor: '#1C1C1E', borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333' },
  mealHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  mealTitle: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 10 },
  
  input: { backgroundColor: '#090C16', color: 'white', padding: 12, borderRadius: 10, minHeight: 60, textAlignVertical: 'top', marginBottom: 10, borderWidth: 1, borderColor: '#2C2C2E' },
  calInputContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  calInput: { backgroundColor: '#090C16', color: 'white', padding: 8, borderRadius: 8, width: 60, textAlign: 'center', borderWidth: 1, borderColor: '#2C2C2E' },

  bigSaveBtn: { backgroundColor: '#5856D6', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});