import React, { useState, useEffect, useContext } from 'react';
import { UserContext } from '../context/UserContext'; 
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, Image, 
  TouchableOpacity, StatusBar, ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { doc, onSnapshot, getDoc } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function MemberHome({ navigation }) {
  const { userData } = useContext(UserContext);
  
  const [todayWorkout, setTodayWorkout] = useState('');
  const [todayDiet, setTodayDiet] = useState('');
  const [loading, setLoading] = useState(true);
  const [remainingDays, setRemainingDays] = useState(0);
  const [dietSource, setDietSource] = useState(null); // 'ozel' veya 'genel'

  // 1. Bugünün Gününü Belirle
  const dayIndex = new Date().getDay();
  const daysMap = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const todayName = daysMap[dayIndex];

  console.log("📅 Bugün:", todayName); // KONSOL KONTROL 1

  // 2. Kalan Gün
  useEffect(() => {
    if (userData?.membershipEnd) {
      const today = new Date();
      const endDate = userData.membershipEnd.toDate ? userData.membershipEnd.toDate() : new Date(userData.membershipEnd);
      const diffTime = endDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setRemainingDays(diffDays > 0 ? diffDays : 0);
    }
  }, [userData]);

  // 3. Veri Formatlama (Hata Önleyici)
  const formatDietData = (data) => {
    if (!data || !data.weeklyPlan) {
        console.log("❌ Formatlama Hatası: data veya weeklyPlan yok.");
        return null;
    }
    
    const dayData = data.weeklyPlan[todayName];
    if (!dayData) {
        console.log(`❌ ${todayName} günü için veri bulunamadı.`);
        return null;
    }

    let summary = [];
    // Güvenli erişim (?. kullanımı)
    if (dayData['Kahvaltı']?.food) summary.push(`🍳 Kahvaltı: ${dayData['Kahvaltı'].food}`);
    if (dayData['Öğle Yemeği']?.food) summary.push(`🥗 Öğle: ${dayData['Öğle Yemeği'].food}`);
    if (dayData['Akşam Yemeği']?.food) summary.push(`🌙 Akşam: ${dayData['Akşam Yemeği'].food}`);
    if (dayData['Ara Öğün']?.food) summary.push(`🍎 Ara: ${dayData['Ara Öğün'].food}`);

    const result = summary.length > 0 ? summary.join('\n\n') : null;
    console.log("✅ Formatlanan Diyet:", result);
    return result;
  };

  // 4. Verileri Çekme
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    console.log("👤 Kullanıcı ID:", user.uid);

    // A) Program
    const unsubWorkout = onSnapshot(doc(db, "programs", user.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setTodayWorkout(data[todayName] || "");
      } else {
        setTodayWorkout("");
      }
    });

    // B) Diyet (ÖNCE ÖZEL, YOKSA GENEL)
    const unsubDiet = onSnapshot(doc(db, "diets", user.uid), async (docSnap) => {
      let dietText = null;
      let source = '';

      if (docSnap.exists()) {
         console.log("🟢 Özel Diyet Belgesi Bulundu!");
         dietText = formatDietData(docSnap.data());
         if (dietText) source = 'ozel';
      } else {
         console.log("⚪ Özel Diyet Belgesi YOK.");
      }

      if (!dietText) {
         console.log("🟡 Genele Bakılıyor...");
         try {
           const generalSnap = await getDoc(doc(db, "diets", "GENEL_DIYET"));
           if (generalSnap.exists()) {
             dietText = formatDietData(generalSnap.data());
             if (dietText) source = 'genel';
           }
         } catch (e) {
           console.log("Genel diyet hatası:", e);
         }
      }

      setTodayDiet(dietText || "");
      setDietSource(source);
      setLoading(false);
    });

    return () => {
      unsubWorkout();
      unsubDiet();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image 
              source={{ uri: userData?.profileImage || 'https://randomuser.me/api/portraits/men/32.jpg' }} 
              style={styles.avatar} 
            />
            <View>
              <Text style={styles.welcomeText}>Hoş Geldin,</Text>
              <Text style={styles.userName}>{userData?.name || 'Değerli Üye'}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.bellButton} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications" size={24} color="#BBB" />
            <View style={styles.badge} />
          </TouchableOpacity>
        </View>

        {/* ÜYELİK KARTI */}
        <View style={styles.membershipCard}>
          <View>
            <Text style={styles.cardLabel}>Üyelik Durumu</Text>
            <View style={styles.daysContainer}>
              <Text style={styles.daysText}>{remainingDays} Gün</Text>
            </View>
            <Text style={styles.cardSubLabel}>Kalan Süre</Text>
          </View>
          <View style={styles.iconCircle}>
             <MaterialCommunityIcons name="dumbbell" size={32} color="white" />
          </View>
          <View style={styles.cardFooter}>
            <Text style={styles.premiumText}>{userData?.membershipType || 'Paket Yok'}</Text>
            <Text style={styles.activeText}>{remainingDays > 0 ? 'Aktif' : 'Pasif'}</Text>
          </View>
        </View>

        {/* PROGRAM KARTI */}
        <Text style={styles.sectionTitle}>Özel Program ({todayName})</Text>
        {loading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{marginBottom: 20}} />
        ) : todayWorkout ? (
            <View style={styles.workoutContainer}>
                <View style={[styles.workoutRow, { borderBottomWidth: 0, paddingBottom: 5 }]}>
                    <View style={styles.workoutIconBox}>
                        <FontAwesome5 name="running" size={14} color="white" />
                    </View>
                    <View style={{flex: 1}}>
                        <Text style={styles.workoutName}>Kişiye Özel Program</Text>
                        <Text style={styles.workoutDetails}>Eğitmen tarafından atandı</Text>
                    </View>
                </View>
                <View style={{ paddingLeft: 44, paddingRight: 10, paddingBottom: 5 }}>
                    <Text style={{ color: '#DDD', fontSize: 15, lineHeight: 24 }}>
                      {todayWorkout}
                    </Text>
                </View>
            </View>
        ) : (
            <View style={styles.emptyState}>
                <MaterialCommunityIcons name="sleep" size={32} color="#666" style={{marginBottom: 8}} />
                <Text style={{color: '#888'}}>Bugün için programın yok.</Text>
            </View>
        )}

        {/* DİYET KARTI */}
        <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop: 24, marginBottom: 16}}>
            <Text style={{fontSize: 18, fontWeight: 'bold', color: 'white'}}>Özel Diyet ({todayName})</Text>
            {/* Hangi diyetin gösterildiğini anlamak için ufak bir etiket */}
            {dietSource && (
                <View style={{backgroundColor: dietSource === 'ozel' ? '#4CAF50' : '#FFAE00', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4}}>
                    <Text style={{fontSize: 10, fontWeight:'bold', color:'black'}}>
                        {dietSource === 'ozel' ? 'ÖZEL' : 'GENEL'}
                    </Text>
                </View>
            )}
        </View>

        {loading ? (
            <ActivityIndicator size="small" color="#4CAF50" style={{marginBottom: 20}} />
        ) : todayDiet ? (
            <View style={styles.workoutContainer}> 
                <View style={[styles.workoutRow, { borderBottomWidth: 0, paddingBottom: 5 }]}>
                   <View style={[styles.workoutIconBox, { backgroundColor: '#4CAF50' }]}>
                       <MaterialCommunityIcons name="food-apple" size={14} color="white" />
                   </View>
                   <View style={{flex: 1}}>
                       <Text style={[styles.workoutName, { color: '#4CAF50' }]}>Beslenme Planı</Text>
                       <Text style={styles.workoutDetails}>Günlük Öğünlerin</Text>
                   </View>
                </View>
                <View style={{ paddingLeft: 44, paddingRight: 10, paddingBottom: 5 }}>
                   <Text style={{ color: '#DDD', fontSize: 15, lineHeight: 24 }}>
                     {todayDiet}
                   </Text>
                </View>
            </View>
        ) : (
            <View style={styles.emptyState}>
                <MaterialCommunityIcons name="silverware-clean" size={32} color="#666" style={{marginBottom: 8}} />
                <Text style={{color: '#888'}}>Bugün için diyet girilmemiş.</Text>
            </View>
        )}

        {/* BUTONLAR */}
        <Text style={[styles.sectionTitle, {marginTop: 24}]}>Hızlı Erişim</Text>
        <View style={styles.gridContainer}>
          <TouchableOpacity style={styles.gridButton} onPress={() => navigation.navigate('Egzersiz', { isGeneral: true })}>
            <View style={[styles.gridIconBg, { backgroundColor: 'rgba(0, 208, 94, 0.15)' }]}> 
               <MaterialCommunityIcons name="calendar-check" size={24} color={colors.success} />
            </View>
            <Text style={styles.gridText}>Haftalık Genel Program</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridButton} onPress={() => navigation.navigate('DietPlan', { forceGeneral: true })}>
            <View style={[styles.gridIconBg, { backgroundColor: 'rgba(255, 174, 0, 0.15)' }]}> 
               <MaterialCommunityIcons name="silverware-fork-knife" size={24} color="#FFAE00" />
            </View>
            <Text style={styles.gridText}>Genel Diyet Listesi</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.gridButton} onPress={() => navigation.navigate('TrainerChat')}>
            <View style={[styles.gridIconBg, { backgroundColor: 'rgba(0, 194, 255, 0.15)' }]}> 
               <Ionicons name="chatbubble-ellipses" size={24} color="#00C2FF" />
            </View>
            <Text style={styles.gridText}>Canlı Destek</Text>
          </TouchableOpacity>

           <TouchableOpacity style={styles.gridButton} onPress={() => navigation.navigate('QRScanner')}>
            <View style={[styles.gridIconBg, { backgroundColor: 'rgba(157, 0, 255, 0.15)' }]}> 
               <MaterialCommunityIcons name="qrcode-scan" size={24} color="#9D00FF" />
            </View>
            <Text style={styles.gridText}>QR Kod</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.aiCard} onPress={() => navigation.navigate('AI')}>
          <View style={styles.aiIconContainer}><MaterialCommunityIcons name="robot" size={28} color={colors.primary} /></View>
          <View style={styles.aiTextContainer}><Text style={styles.aiTitle}>Yapay Zeka ile Sohbet</Text><Text style={styles.aiSubtitle}>AI Fitness Asistanı</Text></View>
        </TouchableOpacity>

        <View style={{ height: 80 }} /> 
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12, borderWidth: 2, borderColor: colors.primary },
  welcomeText: { color: colors.textSecondary || '#888', fontSize: 14 },
  userName: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  bellButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface || '#1C1C1E', justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.error || 'red' },
  
  membershipCard: { backgroundColor: colors.primary, borderRadius: 24, padding: 20, height: 180, justifyContent: 'space-between', marginBottom: 24 },
  cardLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  daysContainer: { marginVertical: 4 },
  daysText: { fontSize: 36, fontWeight: 'bold', color: '#FFF' },
  cardSubLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 14 },
  iconCircle: { position: 'absolute', top: 20, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: 16 },
  premiumText: { color: '#FFF', fontWeight: '500' },
  activeText: { color: '#FFF', fontWeight: 'bold' },

  workoutContainer: { backgroundColor: colors.surface || '#1C1C1E', borderRadius: 20, padding: 16, marginBottom: 10 },
  workoutRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#333' },
  workoutIconBox: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  workoutName: { color: 'white', fontSize: 15, fontWeight: 'bold' },
  workoutDetails: { color: '#888', fontSize: 12 },
  emptyState: { backgroundColor: colors.surface || '#1C1C1E', borderRadius: 20, padding: 20, alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#444' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 16 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
  gridButton: { width: '48%', backgroundColor: colors.surface || '#1C1C1E', borderRadius: 20, padding: 16, marginBottom: 16, alignItems: 'center', justifyContent: 'center', height: 140 },
  gridIconBg: { width: 50, height: 50, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  gridText: { color: 'white', textAlign: 'center', fontSize: 14, fontWeight: '500' },

  aiCard: { backgroundColor: colors.primary, borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 24, justifyContent: 'center' },
  aiIconContainer: { width: 50, height: 50, borderRadius: 16, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  aiTitle: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  aiSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
});