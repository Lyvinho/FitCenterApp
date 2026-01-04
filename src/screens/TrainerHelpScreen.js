import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  TouchableOpacity, TextInput, StatusBar, LayoutAnimation, Platform, UIManager
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../constants/colors';

// Android için animasyonu aktifleştir
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function TrainerHelpScreen({ navigation }) {
  const [openId, setOpenId] = useState(null); // Hangi sorunun açık olduğunu tutar

  const faqs = [
    { id: 1, q: 'Nasıl üye eklerim?', a: 'Ana sayfadaki "Hızlı Erişim" menüsünden veya "Üyeler" sekmesindeki + butonundan ekleyebilirsiniz.' },
    { id: 2, q: 'Program nasıl silinir?', a: 'Program detayına girip sağ üstteki seçeneklerden silebilirsiniz.' },
    { id: 3, q: 'Şifremi nasıl değiştiririm?', a: 'Profil > Hesap Ayarları > Güvenlik kısmından şifrenizi güncelleyebilirsiniz.' },
    { id: 4, q: 'Verilerim güvende mi?', a: 'Evet, tüm verileriniz uçtan uca şifreleme ile korunmaktadır.' },
  ];

  const toggleItem = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenId(openId === id ? null : id);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Yardım</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* SSS */}
        <Text style={styles.sectionTitle}>Sıkça Sorulan Sorular</Text>
        
        {faqs.map((item) => (
          <View key={item.id} style={styles.faqItem}>
            <TouchableOpacity 
              style={styles.faqHeader} 
              onPress={() => toggleItem(item.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.faqQuestion}>{item.q}</Text>
              <Ionicons 
                name={openId === item.id ? "chevron-up" : "chevron-down"} 
                size={20} color="#BBB" 
              />
            </TouchableOpacity>
            {openId === item.id && (
              <View style={styles.faqBody}>
                <Text style={styles.faqAnswer}>{item.a}</Text>
              </View>
            )}
          </View>
        ))}

        {/* Bize Ulaşın Formu */}
        <Text style={[styles.sectionTitle, { marginTop: 30 }]}>Bize Ulaşın</Text>
        <Text style={styles.label}>Mesajınız</Text>
        <TextInput 
          style={styles.textArea}
          placeholder="Sorununuzu veya önerinizi buraya yazın..."
          placeholderTextColor="#666"
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.sendButton}>
          <Text style={styles.sendButtonText}>Gönder</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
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
  sectionTitle: { color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  
  // Accordion
  faqItem: { backgroundColor: '#1C1C1E', borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  faqQuestion: { color: 'white', fontSize: 15, fontWeight: '500' },
  faqBody: { paddingHorizontal: 16, paddingBottom: 16 },
  faqAnswer: { color: '#AAA', fontSize: 14, lineHeight: 20 },
  
  // Form
  label: { color: '#BBB', fontSize: 14, marginBottom: 8 },
  textArea: { 
    backgroundColor: '#1C1C1E', borderRadius: 16, padding: 16, 
    color: 'white', height: 120, borderWidth: 1, borderColor: '#333', fontSize: 15
  },
  sendButton: {
    backgroundColor: '#2E64E5', height: 56, borderRadius: 16, 
    justifyContent: 'center', alignItems: 'center', marginTop: 24
  },
  sendButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' }
});