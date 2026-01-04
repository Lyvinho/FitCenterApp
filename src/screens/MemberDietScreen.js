import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, FlatList, StatusBar, ActivityIndicator 
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig';
import colors from '../constants/colors';

export default function MemberDietScreen({ navigation }) {
  const [selectedDay, setSelectedDay] = useState('Pazartesi');
  const [dietPlan, setDietPlan] = useState({});
  const [loading, setLoading] = useState(true);

  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const shortDay = (day) => day.slice(0, 3);

  // KULLANICININ KENDİ DİYETİNİ ÇEK
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // 'diets' koleksiyonunda Belge ID'si = Kullanıcı ID'si olanı dinle
    const unsub = onSnapshot(doc(db, "diets", user.uid), (doc) => {
      if (doc.exists()) {
        setDietPlan(doc.data());
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const todayDiet = dietPlan[selectedDay] || "";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Beslenme Programım</Text>
        <View style={{width: 40}} /> 
      </View>

      {/* GÜN SEÇİCİ */}
      <View style={styles.daysContainer}>
        <FlatList
          data={days}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.dayButton, selectedDay === item && styles.dayButtonActive]}
              onPress={() => setSelectedDay(item)}
            >
              <Text style={[styles.dayText, selectedDay === item && styles.dayTextActive]}>
                {shortDay(item)}
              </Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
            <ActivityIndicator size="large" color="#4CAF50" style={{marginTop: 50}} />
        ) : (
            <>
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.iconBox}>
                            <MaterialCommunityIcons name="food-apple" size={24} color="white" />
                        </View>
                        <Text style={styles.cardTitle}>{selectedDay} Menüsü</Text>
                    </View>

                    {todayDiet ? (
                        <Text style={styles.dietText}>{todayDiet}</Text>
                    ) : (
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons name="silverware-clean" size={40} color="#666" />
                            <Text style={styles.emptyText}>Bu gün için beslenme planı girilmemiş.</Text>
                        </View>
                    )}
                </View>

                {todayDiet !== "" && (
                    <View style={styles.noteBox}>
                        <Ionicons name="water" size={20} color="#00D0FF" />
                        <Text style={styles.noteText}>Gün boyunca en az 2.5 - 3 litre su içmeyi unutma.</Text>
                    </View>
                )}
            </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  backBtn: { padding: 8, backgroundColor: '#1C1C1E', borderRadius: 12 },

  daysContainer: { marginBottom: 20, height: 50 },
  dayButton: { width: 60, height: 40, borderRadius: 12, backgroundColor: '#1C1C1E', justifyContent: 'center', alignItems: 'center', marginRight: 10, borderWidth: 1, borderColor: '#333' },
  dayButtonActive: { backgroundColor: '#4CAF50', borderColor: '#4CAF50' },
  dayText: { color: '#888', fontWeight: '600' },
  dayTextActive: { color: 'white', fontWeight: 'bold' },

  content: { paddingHorizontal: 20 },
  card: { backgroundColor: '#1C1C1E', borderRadius: 20, padding: 20, minHeight: 200, borderWidth: 1, borderColor: '#333' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, borderBottomWidth: 1, borderColor: '#333', paddingBottom: 15 },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#4CAF50', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  dietText: { color: '#DDD', fontSize: 16, lineHeight: 28 },
  
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  emptyText: { color: '#666', marginTop: 16, fontSize: 14 },

  noteBox: { flexDirection: 'row', backgroundColor: 'rgba(0, 208, 255, 0.1)', marginTop: 20, padding: 16, borderRadius: 12, alignItems: 'center' },
  noteText: { color: '#00D0FF', marginLeft: 10, fontSize: 13 }
});