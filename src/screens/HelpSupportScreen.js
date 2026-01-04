import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function HelpSupportScreen({ navigation }) {
  const [activeFaq, setActiveFaq] = useState(null);

  const faqs = [
    { id: 1, q: 'Üyeliğimi nasıl dondururum?', a: 'Profil ayarlarından üyelik yönetimi sekmesine giderek dondurma talebi oluşturabilirsiniz.' },
    { id: 2, q: 'Antrenman programını nasıl değiştiririm?', a: 'Antrenörünüzle mesajlaşma bölümünden iletişime geçerek değişiklik talep edebilirsiniz.' },
    { id: 3, q: 'Ödeme bilgilerimi nasıl güncellerim?', a: 'Hesap Ayarları > Ödeme Yöntemleri menüsünden kart bilgilerinizi güncelleyebilirsiniz.' },
    { id: 4, q: 'Beslenme planı nasıl oluşturulur?', a: 'Antrenörünüz hedeflerinize uygun beslenme planını sizin için oluşturup sisteme yükleyecektir.' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Yardım ve Destek</Text>
        <View style={{width: 24}} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* SSS */}
        <Text style={styles.sectionTitle}>Sıkça Sorulan Sorular</Text>
        {faqs.map((item) => (
          <View key={item.id} style={styles.faqCard}>
            <TouchableOpacity 
              style={styles.faqHeader} 
              onPress={() => setActiveFaq(activeFaq === item.id ? null : item.id)}
            >
              <Text style={styles.faqQuestion}>{item.q}</Text>
              <Ionicons name={activeFaq === item.id ? "chevron-up" : "chevron-down"} size={20} color="#BBB" />
            </TouchableOpacity>
            {activeFaq === item.id && (
              <View style={styles.faqBody}>
                <Text style={styles.faqAnswer}>{item.a}</Text>
              </View>
            )}
          </View>
        ))}

        {/* Bize Ulaşın */}
        <Text style={styles.sectionTitle}>Bize Ulaşın</Text>
        
        <Text style={styles.label}>Konu</Text>
        <View style={styles.inputBox}>
          <Text style={{color: 'white'}}>Konu seçiniz</Text>
          <Ionicons name="chevron-down" size={20} color="white" />
        </View>

        <Text style={styles.label}>Mesajınız</Text>
        <TextInput 
          style={styles.textArea} 
          placeholder="Sorununuzu detaylı bir şekilde açıklayınız..." 
          placeholderTextColor="#666" 
          multiline 
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.sendButton}>
          <Ionicons name="paper-plane" size={20} color="black" style={{marginRight: 8}} />
          <Text style={styles.sendBtnText}>Gönder</Text>
        </TouchableOpacity>

        {/* Acil Destek */}
        <View style={styles.emergencyCard}>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 8}}>
            <MaterialCommunityIcons name="phone" size={20} color="#00D05E" />
            <Text style={styles.emergencyTitle}>Acil Destek</Text>
          </View>
          <Text style={styles.emergencyText}>Acil durumlar için 7/24 destek hattımızı arayabilirsiniz.</Text>
          <Text style={styles.phoneNum}>+90 (800) 123 45 67</Text>
        </View>

        <View style={{height: 40}} />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  content: { padding: 20 },

  sectionTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 16, marginTop: 10 },
  
  // SSS
  faqCard: { backgroundColor: '#151925', borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, alignItems: 'center' },
  faqQuestion: { color: 'white', fontSize: 14, flex: 1 },
  faqBody: { padding: 16, paddingTop: 0, backgroundColor: '#151925' },
  faqAnswer: { color: '#888', fontSize: 13, lineHeight: 20 },

  // Form
  label: { color: '#BBB', fontSize: 14, marginBottom: 8, marginTop: 10 },
  inputBox: { backgroundColor: '#151925', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between' },
  textArea: { backgroundColor: '#151925', padding: 16, borderRadius: 12, color: 'white', height: 120 },
  sendButton: { backgroundColor: '#00D05E', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20, flexDirection: 'row', justifyContent: 'center' },
  sendBtnText: { color: 'black', fontWeight: 'bold', fontSize: 16 },

  // Acil Destek
  emergencyCard: { backgroundColor: '#151925', padding: 20, borderRadius: 16, marginTop: 30, borderWidth: 1, borderColor: '#1F2937' },
  emergencyTitle: { color: 'white', fontWeight: 'bold', marginLeft: 8 },
  emergencyText: { color: '#888', fontSize: 13, marginBottom: 12 },
  phoneNum: { color: '#00D05E', fontSize: 16, fontWeight: 'bold' },
});