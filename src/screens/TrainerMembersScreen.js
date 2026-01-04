import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  Image,
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, where, getDocs } from "firebase/firestore"; // Firebase araçları
import { db } from '../../firebaseConfig'; // Veritabanı bağlantısı
import colors from '../constants/colors';

export default function TrainerMembersScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [members, setMembers] = useState([]); // Gerçek üyeler burada tutulacak
  const [loading, setLoading] = useState(true);

  // Sayfa açılınca verileri çek
  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      // 1. Sorgu Hazırla: Rolü 'member' olanları bul
      const q = query(collection(db, "users"), where("role", "==", "member"));
      
      // 2. Veriyi Getir
      const querySnapshot = await getDocs(q);
      
      // 3. Listeye Dönüştür
      const membersList = [];
      querySnapshot.forEach((doc) => {
        membersList.push({ id: doc.id, ...doc.data() });
      });

      setMembers(membersList);
    } catch (error) {
      console.error("Üyeler çekilemedi:", error);
    } finally {
      setLoading(false);
    }
  };

  // Arama Filtresi (Gerçek veriler üzerinde)
  const filteredMembers = members.filter(m => 
    m.name && m.name.toLowerCase().includes(searchText.toLowerCase())
  );

const renderMember = ({ item }) => (
  <TouchableOpacity 
    style={styles.card}
    // BURASI YENİ: Tıklayınca 'TrainerMemberDetail' sayfasına git ve 'item' (üye verisi) gönder
    onPress={() => navigation.navigate('TrainerMemberDetail', { member: item })}
  >
    <Image 
      source={{ uri: 'https://cdn-icons-png.flaticon.com/512/149/149071.png' }} 
      style={styles.avatar} 
    />
    <View style={styles.info}>
      <Text style={styles.name}>{item.name || 'İsimsiz Üye'}</Text>
      <Text style={styles.email}>{item.email}</Text>
    </View>
    
    <View style={[styles.statusBadge, { backgroundColor: 'rgba(0,208,94,0.2)' }]}>
      <Text style={[styles.statusText, { color: colors.success }]}>Aktif</Text>
    </View>
    
    <Ionicons name="chevron-forward" size={20} color="#666" style={{marginLeft: 10}}/>
  </TouchableOpacity>
);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Üyeler</Text>
        {/* Yenile Butonu */}
        <TouchableOpacity onPress={() => { setLoading(true); fetchMembers(); }}>
           <Ionicons name="refresh" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Arama Barı */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" style={{marginRight: 10}} />
        <TextInput 
          style={styles.searchInput}
          placeholder="Üye ara..."
          placeholderTextColor="#888"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Liste */}
      {loading ? (
        <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{color:'#666', marginTop:10}}>Üyeler yükleniyor...</Text>
        </View>
      ) : (
        <FlatList 
          data={filteredMembers}
          renderItem={renderMember}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <Text style={{color:'#666', textAlign:'center', marginTop:20}}>Henüz kayıtlı üye yok.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderBottomWidth: 1, borderBottomColor: '#232836'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    margin: 20, padding: 12, borderRadius: 12
  },
  searchInput: { flex: 1, color: 'white' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    padding: 16, borderRadius: 16, marginBottom: 12
  },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 16, backgroundColor:'#333' },
  info: { flex: 1 },
  name: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  email: { color: '#888', fontSize: 12 }, // Plan yerine email gösterdik
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 12, fontWeight: 'bold' }
});