import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { doc, getDoc } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig'; 
import colors from '../constants/colors';

// 🔥 ADI GÜNCELLENDİ: DietPlanScreen -> DietScreen
export default function DietScreen({ route, navigation }) { 
  // 1. Parametreyi alıyoruz (forceGeneral: true gelirse zorla genel açılır)
  const { forceGeneral } = route.params || {};

  const [dietPlan, setDietPlan] = useState({});
  const [loading, setLoading] = useState(true);
  
  // Bugünü otomatik seç
  const dayMap = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const todayStr = dayMap[new Date().getDay()];
  const [activeDay, setActiveDay] = useState(todayStr === 'Pazar' ? 'Pazartesi' : todayStr);
  
  const [isGeneral, setIsGeneral] = useState(false);

  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  
  const mealConfig = {
    'Kahvaltı': { icon: 'coffee-outline', color: '#FFAE00' },
    'Öğle Yemeği': { icon: 'food-drumstick-outline', color: '#FF8800' },
    'Akşam Yemeği': { icon: 'weather-night', color: '#9D00FF' },
    'Ara Öğün': { icon: 'food-apple-outline', color: '#00D05E' },
  };

  useEffect(() => {
    const fetchDiet = async () => {
      setLoading(true);
      try {
        const user = auth.currentUser;
        if (!user) return;

        let targetPlan = {};
        let generalMode = false;

        // SENARYO 1: Zorla Genel Diyet İstenmişse (Butondan geldiyse)
        if (forceGeneral) {
           console.log("🔵 Genel Diyet İsteniyor...");
           const generalDoc = await getDoc(doc(db, "diets", "GENEL_DIYET"));
           if (generalDoc.exists()) {
             targetPlan = generalDoc.data().weeklyPlan || {};
             generalMode = true;
           }
        } 
        // SENARYO 2: Normal Akış (Önce Özel, Yoksa Genel)
        else {
           console.log("🟣 Kişiye Özel Kontrol Ediliyor...");
           const personalDoc = await getDoc(doc(db, "diets", user.uid));
           
           if (personalDoc.exists()) {
             console.log("✅ Özel Diyet Bulundu");
             targetPlan = personalDoc.data().weeklyPlan || {};
             generalMode = false;
           } else {
             console.log("⚪ Özel Yok, Genele Bakılıyor...");
             const generalDoc = await getDoc(doc(db, "diets", "GENEL_DIYET"));
             if (generalDoc.exists()) {
               targetPlan = generalDoc.data().weeklyPlan || {};
               generalMode = true;
             }
           }
        }

        setDietPlan(targetPlan);
        setIsGeneral(generalMode);

      } catch (error) {
        console.error("Diyet çekme hatası:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDiet();
  }, [forceGeneral]);

  // Seçili günün verisi
  const currentDayData = dietPlan[activeDay] || {};
  const mealKeys = ['Kahvaltı', 'Öğle Yemeği', 'Akşam Yemeği', 'Ara Öğün'];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        
        {/* 🔥 BAŞLIK DİNAMİK OLDU */}
        <Text style={styles.headerTitle}>
            {isGeneral ? 'Genel Diyet Listesi' : 'Kişiye Özel Diyet'}
        </Text>
        
        {/* Rozet */}
        <View style={[styles.badge, { backgroundColor: isGeneral ? '#333' : 'rgba(255, 174, 0, 0.2)' }]}>
            <Text style={[styles.badgeText, { color: isGeneral ? '#888' : '#FFAE00' }]}>
                {isGeneral ? 'Genel' : 'Özel ⭐'}
            </Text>
        </View>
      </View>

      {/* GÜN SEÇİMİ */}
      <View style={{ height: 60 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysContainer}>
          {days.map((day) => (
            <TouchableOpacity 
              key={day} 
              style={[styles.dayButton, activeDay === day && styles.dayButtonActive]}
              onPress={() => setActiveDay(day)}
            >
              <Text style={[styles.dayText, activeDay === day && styles.dayTextActive]}>{day}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* İÇERİK */}
      <ScrollView contentContainerStyle={styles.content}>
        
        {loading ? (
           <ActivityIndicator size="large" color="#FFAE00" style={{marginTop: 50}} />
        ) : Object.keys(currentDayData).length === 0 ? (
           <View style={styles.emptyState}>
             <MaterialCommunityIcons name="food-off" size={60} color="#333" />
             <Text style={styles.emptyText}>{activeDay} günü için diyet yok.</Text>
           </View>
        ) : (
           mealKeys.map((mealName) => {
             const mealData = currentDayData[mealName];
             if (!mealData || (!mealData.food && !mealData.cal)) return null;

             const conf = mealConfig[mealName] || { icon: 'food', color: '#888' };

             return (
               <View key={mealName} style={styles.mealCard}>
                 <View style={styles.cardLeft}>
                    <View style={[styles.iconBox, { backgroundColor: conf.color }]}>
                       <MaterialCommunityIcons name={conf.icon} size={24} color="white" />
                    </View>
                    <View style={styles.line} />
                 </View>
                 
                 <View style={styles.cardRight}>
                    <View style={styles.mealHeader}>
                        <Text style={styles.mealTitle}>{mealName}</Text>
                        {mealData.cal ? (
                            <Text style={styles.calText}>{mealData.cal} kcal</Text>
                        ) : null}
                    </View>
                    <Text style={styles.foodText}>{mealData.food}</Text>
                 </View>
               </View>
             );
           })
        )}
        
        <View style={{height: 40}} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 20, paddingBottom: 10 
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' }, // Font biraz küçültüldü sığsın diye
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: 'bold' },

  daysContainer: { paddingHorizontal: 16, alignItems: 'center' },
  dayButton: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#1C1C1E', marginRight: 10, borderWidth: 1, borderColor: '#333' },
  dayButtonActive: { backgroundColor: '#FFAE00', borderColor: '#FFAE00' },
  dayText: { color: '#888', fontWeight: 'bold' },
  dayTextActive: { color: 'white' },

  content: { padding: 20 },
  
  mealCard: { flexDirection: 'row', marginBottom: 20 },
  cardLeft: { alignItems: 'center', marginRight: 16 },
  iconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  line: { flex: 1, width: 2, backgroundColor: '#333', marginTop: -5, marginBottom: -20, zIndex: 1 }, 
  
  cardRight: { flex: 1, backgroundColor: '#1C1C1E', borderRadius: 16, padding: 16, minHeight: 80, justifyContent: 'center' },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  mealTitle: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  calText: { color: '#FFAE00', fontWeight: 'bold', fontSize: 14 },
  foodText: { color: '#BBB', fontSize: 14, lineHeight: 20 },

  emptyState: { alignItems: 'center', marginTop: 50, opacity: 0.5 },
  emptyText: { color: '#888', marginTop: 16, fontSize: 16 }
});