import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  Image, 
  TouchableOpacity, 
  ScrollView,
  StatusBar
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import colors from '../constants/colors';

export default function TrainerMemberDetailScreen({ route, navigation }) {
  // Önceki sayfadan gelen 'member' verisini alıyoruz
  const { member } = route.params || {};

  // 🔥 VERİ ÇEKME MANTIĞI DÜZELTİLDİ
  // PhysicalInfoScreen.js'de veriler 'physicalInfo' altında saklanıyor.
  const name = member?.name || 'İsimsiz Üye';
  
  // Eğer physicalInfo varsa oradan al, yoksa '-' koy
  const age = member?.age || '-'; // Yaş genelde ana objede olur, yoksa '-'
  const weight = member?.physicalInfo?.weight || '-'; // DOĞRU YOL
  const height = member?.physicalInfo?.height || '-'; // DOĞRU YOL
  const target = member?.physicalInfo?.target || 'Belirtilmemiş'; // Hedef

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* --- HEADER --- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Üye Detayı</Text>
        <View style={{width: 40}} /> 
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* --- PROFİL --- */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: member?.profileImage || 'https://randomuser.me/api/portraits/women/44.jpg' }}
              style={styles.avatar} 
            />
          </View>
          <Text style={styles.nameText}>{name}</Text>
          <Text style={{color:'#888', marginTop:4}}>{member?.email}</Text>
        </View>

        {/* --- İSTATİSTİKLER (YAŞ / KG / CM) --- */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{age}</Text>
            <Text style={styles.statLabel}>Yaş</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{weight}</Text>
            <Text style={styles.statLabel}>kg</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{height}</Text>
            <Text style={styles.statLabel}>cm</Text>
          </View>
        </View>

        {/* --- MEVCUT DURUM --- */}
        <Text style={styles.sectionTitle}>Mevcut Durum</Text>
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(0, 208, 94, 0.1)' }]}>
              <Ionicons name="contract" size={20} color="#00D05E" /> 
            </View>
            <View>
              <Text style={styles.statusLabel}>Hedef</Text>
              {/* Hedef bilgisini de çektik */}
              <Text style={styles.statusValue}>{target}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.statusRow}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(94, 92, 230, 0.1)' }]}>
              <Ionicons name="time" size={20} color="#5E5CE6" /> 
            </View>
            <View>
              <Text style={styles.statusLabel}>Son Giriş</Text>
              <Text style={styles.statusValue}>Bugün</Text>
            </View>
          </View>
        </View>

        {/* --- AKSİYON BUTONLARI --- */}
        <View style={styles.actionContainer}>
          
          {/* Antrenman Yaz Butonu */}
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#00D05E' }]}
            onPress={() => navigation.navigate('TrainerWorkoutCreate', { member: member })}
          >
            <FontAwesome5 name="dumbbell" size={18} color="black" style={{marginRight: 10}} />
            <Text style={[styles.actionText, { color: 'black' }]}>Antrenman Programı Yaz</Text>
          </TouchableOpacity>

          {/* Diyet Yaz Butonu */}
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: '#5856D6', marginTop: 16 }]}
            onPress={() => navigation.navigate('TrainerMemberDietCreate', { member: member })} 
          >
            <MaterialCommunityIcons name="silverware-fork-knife" size={20} color="white" style={{marginRight: 10}} />
            <Text style={styles.actionText}>Diyet Listesi Düzenle</Text>
          </TouchableOpacity>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor:'#1C1C1E', borderRadius:20 },
  content: { padding: 20 },
  
  profileSection: { alignItems: 'center', marginBottom: 24 },
  avatarContainer: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: '#00D05E', justifyContent: 'center', alignItems: 'center', marginBottom: 16, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  nameText: { fontSize: 24, fontWeight: 'bold', color: 'white' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  statCard: { width: '30%', backgroundColor: '#1C1C1E', padding: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#00D05E', marginBottom: 4 },
  statLabel: { fontSize: 14, color: '#888' },

  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: 'white', marginBottom: 12 },
  statusCard: { backgroundColor: '#1C1C1E', borderRadius: 20, padding: 20, marginBottom: 32 },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  statusLabel: { color: '#888', fontSize: 12, marginBottom: 2 },
  statusValue: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 16 },

  actionContainer: { marginTop: 0 },
  actionButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: 56, borderRadius: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, elevation: 5 },
  actionText: { fontSize: 16, fontWeight: 'bold', color: 'white' }
});