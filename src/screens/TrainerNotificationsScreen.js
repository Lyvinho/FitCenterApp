import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, Switch, 
  TouchableOpacity, ScrollView, StatusBar 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../constants/colors';

export default function TrainerNotificationsScreen({ navigation }) {
  // Switch State'leri
  const [newMember, setNewMember] = useState(true);
  const [programDone, setProgramDone] = useState(true);
  const [payment, setPayment] = useState(false);
  const [emailNotif, setEmailNotif] = useState(true);
  const [smsNotif, setSmsNotif] = useState(false);

  const NotificationItem = ({ title, icon, value, onValueChange, iconColor }) => (
    <View style={styles.itemContainer}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={[styles.iconBox, { backgroundColor: iconColor + '20' }]}>
           <MaterialCommunityIcons name={icon} size={22} color={iconColor} />
        </View>
        <Text style={styles.itemText}>{title}</Text>
      </View>
      <Switch
        trackColor={{ false: "#333", true: "#8E2DE2" }} // Mor aktif renk
        thumbColor={value ? "#fff" : "#f4f3f4"}
        ios_backgroundColor="#333"
        onValueChange={onValueChange}
        value={value}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bildirimler</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* --- GENEL --- */}
        <Text style={styles.sectionTitle}>Genel</Text>
        <NotificationItem 
          title="Yeni Üye Kaydı" 
          icon="account-plus" 
          iconColor="#8E2DE2" // Mor
          value={newMember} 
          onValueChange={setNewMember} 
        />
        <NotificationItem 
          title="Program Tamamlandı" 
          icon="check-circle-outline" 
          iconColor="#00D05E" // Yeşil
          value={programDone} 
          onValueChange={setProgramDone} 
        />
        <NotificationItem 
          title="Ödeme Alındı" 
          icon="credit-card" 
          iconColor="#FFCC00" // Sarı
          value={payment} 
          onValueChange={setPayment} 
        />

        {/* --- İLETİŞİM --- */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>İletişim</Text>
        <NotificationItem 
          title="E-posta Bildirimleri" 
          icon="email" 
          iconColor="#2E64E5" // Mavi
          value={emailNotif} 
          onValueChange={setEmailNotif} 
        />
        <NotificationItem 
          title="SMS Bildirimleri" 
          icon="message-processing" 
          iconColor="#FF6F00" // Turuncu
          value={smsNotif} 
          onValueChange={setSmsNotif} 
        />

      </ScrollView>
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
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20 },
  sectionTitle: { color: '#888', fontSize: 14, marginBottom: 12, textAlign: 'center' },
  itemContainer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1C1C1E', padding: 16, borderRadius: 16, marginBottom: 12
  },
  iconBox: {
    width: 40, height: 40, borderRadius: 12, justifyContent: 'center', 
    alignItems: 'center', marginRight: 16
  },
  itemText: { color: 'white', fontSize: 16, fontWeight: '500' }
});