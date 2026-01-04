import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, 
  Modal, TextInput, ActivityIndicator, StatusBar, Alert 
} from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { collection, query, orderBy, onSnapshot, addDoc, getDocs, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebaseConfig'; 
import colors from '../constants/colors';

export default function TrainerPaymentsScreen({ navigation }) {
  const [payments, setPayments] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Modal ve Form State'leri
  const [modalVisible, setModalVisible] = useState(false);
  const [members, setMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [adding, setAdding] = useState(false);

  // --- 1. ÖDEMELERİ VE TOPLAM GELİRİ ÇEK (CANLI) ---
  useEffect(() => {
    const q = query(collection(db, "payments"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let sum = 0;
      const list = snapshot.docs.map(doc => {
        const data = doc.data();
        sum += parseFloat(data.amount || 0); // Toplam geliri hesapla
        return { id: doc.id, ...data };
      });
      
      setPayments(list);
      setTotalIncome(sum);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // --- 2. ÜYE LİSTESİNİ ÇEK (Modal için) ---
  const fetchMembers = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "member"));
      const snapshot = await getDocs(q);
      const memberList = snapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name || 'İsimsiz Üye',
        email: doc.data().email
      }));
      setMembers(memberList);
    } catch (error) {
      console.error("Üye çekme hatası:", error);
    }
  };

  const openModal = () => {
    fetchMembers();
    setModalVisible(true);
  };

  // --- 3. YENİ ÖDEME KAYDET ---
  const handleAddPayment = async () => {
    if (!selectedMember || !amount || !description) {
      Alert.alert("Eksik Bilgi", "Lütfen tüm alanları doldurun.");
      return;
    }

    setAdding(true);
    try {
      await addDoc(collection(db, "payments"), {
        memberId: selectedMember.id,
        memberName: selectedMember.name,
        amount: parseFloat(amount),
        description: description, // Örn: 3 Aylık Üyelik, PT Paketi
        createdAt: serverTimestamp(),
        status: 'completed' // Nakit/Kredi Kartı alındı varsayıyoruz
      });

      setModalVisible(false);
      setAmount('');
      setDescription('');
      setSelectedMember(null);
      Alert.alert("Başarılı", "Ödeme kaydı oluşturuldu! 💰");

    } catch (error) {
      Alert.alert("Hata", "Ödeme kaydedilemedi.");
      console.error(error);
    } finally {
      setAdding(false);
    }
  };

  // --- RENDER ITEM ---
  const renderPayment = ({ item }) => {
    // Tarih formatlama
    const dateStr = item.createdAt?.toDate 
      ? item.createdAt.toDate().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' }) 
      : 'Tarih Yok';

    return (
      <View style={styles.paymentCard}>
        <View style={styles.iconContainer}>
           <FontAwesome5 name={item.description.includes('PT') ? "dumbbell" : "credit-card"} size={20} color="#8E2DE2" />
        </View>
        <View style={styles.paymentInfo}>
          <Text style={styles.paymentName}>{item.memberName}</Text>
          <Text style={styles.paymentDesc}>{item.description}</Text>
          <Text style={styles.paymentDate}>{dateStr}</Text>
        </View>
        <Text style={styles.paymentAmount}>+₺{item.amount}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ödemeler & Kasa</Text>
        <View style={{width:24}}/>
      </View>

      {/* TOTAL INCOME CARD */}
      <View style={styles.totalCard}>
        <View>
          <Text style={styles.totalLabel}>Toplam Gelir</Text>
          <Text style={styles.totalValue}>₺{totalIncome.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={styles.totalIconBg}>
          <MaterialCommunityIcons name="finance" size={32} color="white" />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Son İşlemler</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#8E2DE2" style={{marginTop: 50}} />
      ) : (
        <FlatList 
          data={payments}
          renderItem={renderPayment}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Henüz ödeme kaydı yok.</Text>}
        />
      )}

      {/* EKLEME BUTONU (FAB) */}
      <TouchableOpacity style={styles.fab} onPress={openModal}>
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>

      {/* --- ÖDEME EKLEME MODALI --- */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yeni Ödeme Al</Text>
            
            {/* Üye Seçimi (Basit Liste) */}
            <Text style={styles.inputLabel}>Üye Seç:</Text>
            <View style={styles.memberSelector}>
              <FlatList 
                data={members}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                  <TouchableOpacity 
                    style={[styles.memberBadge, selectedMember?.id === item.id && styles.memberBadgeActive]}
                    onPress={() => setSelectedMember(item)}
                  >
                    <Text style={[styles.memberBadgeText, selectedMember?.id === item.id && {color: 'white'}]}>
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            {/* Açıklama */}
            <Text style={styles.inputLabel}>Hizmet Türü:</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Örn: 3 Aylık Üyelik, 10 Ders PT" 
              placeholderTextColor="#666"
              value={description}
              onChangeText={setDescription}
            />

            {/* Tutar */}
            <Text style={styles.inputLabel}>Tutar (TL):</Text>
            <TextInput 
              style={styles.input} 
              placeholder="0.00" 
              placeholderTextColor="#666"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>İptal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.saveButton} onPress={handleAddPayment} disabled={adding}>
                {adding ? <ActivityIndicator color="white"/> : <Text style={styles.saveText}>Kaydet</Text>}
              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  
  // Total Card
  totalCard: { 
    backgroundColor: '#8E2DE2', borderRadius: 20, padding: 24, marginBottom: 24,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    shadowColor: "#8E2DE2", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, elevation: 10
  },
  totalLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 4 },
  totalValue: { color: 'white', fontSize: 32, fontWeight: 'bold' },
  totalIconBg: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },

  sectionTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  
  // Liste
  paymentCard: { 
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', 
    padding: 16, borderRadius: 16, marginBottom: 12 
  },
  iconContainer: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(142, 45, 226, 0.1)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  paymentInfo: { flex: 1 },
  paymentName: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  paymentDesc: { color: '#888', fontSize: 13, marginTop: 2 },
  paymentDate: { color: '#555', fontSize: 11, marginTop: 4 },
  paymentAmount: { color: '#00D05E', fontWeight: 'bold', fontSize: 16 },
  emptyText: { color: '#666', textAlign: 'center', marginTop: 20 },

  // FAB
  fab: {
    position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#8E2DE2', justifyContent: 'center', alignItems: 'center', elevation: 10,
    shadowColor: "#8E2DE2", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5
  },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1C1C1E', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  inputLabel: { color: '#BBB', fontSize: 14, marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#090C16', color: 'white', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  
  // Üye Seçici
  memberSelector: { height: 50 },
  memberBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#333', marginRight: 10, justifyContent: 'center' },
  memberBadgeActive: { backgroundColor: '#8E2DE2' },
  memberBadgeText: { color: '#BBB', fontWeight: '600' },

  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
  cancelButton: { flex: 1, padding: 16, alignItems: 'center', marginRight: 10 },
  cancelText: { color: '#FF4D4D', fontWeight: 'bold' },
  saveButton: { flex: 2, backgroundColor: '#8E2DE2', borderRadius: 12, padding: 16, alignItems: 'center' },
  saveText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});