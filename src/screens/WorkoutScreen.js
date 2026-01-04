import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, FlatList, StatusBar, ActivityIndicator 
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { doc, onSnapshot } from 'firebase/firestore'; // Canlı veri için onSnapshot
import { db } from '../../firebaseConfig';
import colors from '../constants/colors';

export default function WorkoutScreen({ navigation }) {
  const [selectedDay, setSelectedDay] = useState('Pazartesi');
  const [program, setProgram] = useState({});
  const [loading, setLoading] = useState(true);

  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  // GÜNLERİ KISALTMA FONKSİYONU (UI İÇİN)
  const shortDay = (day) => day.slice(0, 3);

  // VERİYİ ÇEKME
  useEffect(() => {
    // 'programs/general' dökümanını CANLI dinle
    const unsub = onSnapshot(doc(db, "programs", "general"), (doc) => {
      if (doc.exists()) {
        setProgram(doc.data());
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Seçili günün antrenman metni
  const todayWorkoutText = program[selectedDay] || "";

  const renderDay = ({ item }) => {
    const isSelected = selectedDay === item;
    return (
      <TouchableOpacity 
        style={[styles.dayButton, isSelected && styles.dayButtonActive]}
        onPress={() => setSelectedDay(item)}
      >
        <Text style={[styles.dayText, isSelected && styles.dayTextActive]}>
          {shortDay(item)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Haftalık Program</Text>
          <Text style={styles.headerSubtitle}>Genel Antrenman Akışı</Text>
        </View>
        <TouchableOpacity style={styles.bellButton}>
           <Ionicons name="calendar" size={24} color="#2E64E5" />
        </TouchableOpacity>
      </View>

      {/* GÜN SEÇİCİ */}
      <View style={styles.daysContainer}>
        <FlatList
          data={days}
          renderItem={renderDay}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {loading ? (
            <ActivityIndicator size="large" color="#2E64E5" style={{marginTop: 50}} />
        ) : (
            <>
                {/* PROGRAM KARTI */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.iconBox}>
                            <MaterialCommunityIcons name="dumbbell" size={24} color="white" />
                        </View>
                        <Text style={styles.cardTitle}>{selectedDay} Antrenmanı</Text>
                    </View>

                    {todayWorkoutText ? (
                        <Text style={styles.workoutText}>{todayWorkoutText}</Text>
                    ) : (
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons name="sleep" size={40} color="#666" />
                            <Text style={styles.emptyText}>Bu gün için tanımlı antrenman yok. Dinlenme günü olabilir!</Text>
                        </View>
                    )}
                </View>

                {/* NOT BÖLÜMÜ */}
                {todayWorkoutText !== "" && (
                    <View style={styles.noteBox}>
                        <Ionicons name="information-circle" size={20} color="#FFAE00" />
                        <Text style={styles.noteText}>Hareketleri yaparken formuna dikkat et ve bol su tüketmeyi unutma.</Text>
                    </View>
                )}
            </>
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, marginBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary },
  headerSubtitle: { fontSize: 14, color: colors.textSecondary },
  bellButton: { padding: 8, backgroundColor: '#1C1C1E', borderRadius: 20 },
  
  daysContainer: { marginBottom: 20, height: 50 },
  dayButton: { width: 60, height: 40, borderRadius: 12, backgroundColor: '#1C1C1E', justifyContent: 'center', alignItems: 'center', marginRight: 10, borderWidth: 1, borderColor: '#333' },
  dayButtonActive: { backgroundColor: '#2E64E5', borderColor: '#2E64E5' },
  dayText: { color: '#888', fontWeight: '600' },
  dayTextActive: { color: 'white', fontWeight: 'bold' },
  
  content: { paddingHorizontal: 20 },
  
  card: { backgroundColor: '#1C1C1E', borderRadius: 20, padding: 20, minHeight: 200, borderWidth: 1, borderColor: '#333' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, borderBottomWidth: 1, borderColor: '#333', paddingBottom: 15 },
  iconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#2E64E5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  
  workoutText: { color: '#DDD', fontSize: 16, lineHeight: 28 },
  
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40 },
  emptyText: { color: '#666', marginTop: 16, textAlign: 'center', fontSize: 14 },
  
  noteBox: { flexDirection: 'row', backgroundColor: 'rgba(255, 174, 0, 0.1)', marginTop: 20, padding: 16, borderRadius: 12, alignItems: 'center' },
  noteText: { color: '#FFAE00', marginLeft: 10, fontSize: 13, flex: 1 }
});