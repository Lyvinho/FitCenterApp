import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  Alert,
  Dimensions
} from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../constants/colors';

const { width } = Dimensions.get('window');

export default function MembershipScreen({ navigation }) {
  // Varsayılan olarak 3 Aylık Standart (ID: 2) seçili olsun (Satış taktiği)
  const [selectedPlanId, setSelectedPlanId] = useState(2);

  // --- PAKET VERİLERİ (SENİN İSTEDİĞİN FİYATLAR VE İÇERİKLER) ---
  const membershipPlans = [
    { 
      id: 1, 
      type: 'standard',
      title: 'Standart Üyelik', 
      subtitle: '1 Aylık',
      price: 2000, 
      period: '₺ / Ay', 
      desc: 'Salonun tüm imkanlarına erişim.',
      icon: 'dumbbell',
      color: '#2E64E5', // Mavi
      features: [
        'Tam kapsamlı salon erişimi',
        'Standart antrenman programı',
        'Duş, dolap ve sauna kullanımı',
        'Ücretsiz WiFi'
      ]
    },
    { 
      id: 2, 
      type: 'standard',
      title: 'Avantajlı Standart', 
      subtitle: '3 Aylık',
      price: 5250, 
      period: '₺ / 3 Ay', 
      desc: 'Aylık 1750₺\'ye gelir. Tasarruflu seçim.',
      tag: 'EN POPÜLER',
      icon: 'fire',
      color: '#9D00FF', // Mor
      features: [
        'Tam kapsamlı salon erişimi',
        '3 Aylık planlanmış gelişim takibi',
        'Standart antrenman programı',
        'Duş, dolap ve sauna kullanımı',
        '%12.5 Fiyat Avantajı'
      ]
    },
    { 
      id: 3, 
      type: 'remote',
      title: 'Evde Fit Kal', 
      subtitle: 'Uzaktan Eğitim',
      price: 750, 
      period: '₺ / Ay', 
      desc: 'Salona gelemeyenler için özel çözüm.',
      tag: 'UZAKTAN',
      icon: 'laptop',
      color: '#00D05E', // Yeşil
      features: [
        'Haftada bir gün hoca ile salonda çalışma',
        'Uzaktan hoca görüşmesi (Haftalık)',
        'Ev ekipmanlarına uygun program',
        'Kişiye özel diyet listesi',
        'WhatsApp soru/cevap desteği'
      ]
    },
    { 
      id: 4, 
      type: 'vip',
      title: 'VIP Üyelik', 
      subtitle: 'Birebir İlgi',
      price: 3500, 
      period: '₺ / Ay', 
      desc: 'Maksimum gelişim için profesyonel destek.',
      tag: 'PREMIUM',
      icon: 'crown',
      color: '#FFD700', // Altın
      features: [
        'Hoca ile birebir (PT) çalışma',
        'Haftalık vücut analizi ve takibi',
        'Gelişmiş özel diyet listesi',
        '7/24 Eğitmen desteği',
        'Tüm salon imkanları + VIP Lounge',
        'Havlu ve su servisi'
      ]
    },
  ];

  // Seçili planın detaylarını bul
  const currentPlan = membershipPlans.find(p => p.id === selectedPlanId);

  // Ödeme Fonksiyonu (Simülasyon)
 const handlePayment = () => {
    // Seçili paketi (currentPlan) parametre olarak gönderiyoruz
    navigation.navigate('Payment', { plan: currentPlan });
};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* --- HEADER --- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Paket Seçimi</Text>
        <View style={{width:40}} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* --- BAŞLIK ALANI --- */}
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>Sana En Uygun Planı Seç </Text>
        </View>

        {/* --- PAKET KARTLARI --- */}
        <Text style={styles.sectionLabel}>MEVCUT PAKETLER</Text>
        
        {membershipPlans.map((plan) => {
          const isSelected = selectedPlanId === plan.id;
          return (
            <TouchableOpacity 
              key={plan.id} 
              activeOpacity={0.9}
              onPress={() => setSelectedPlanId(plan.id)}
              style={[
                styles.planCard, 
                isSelected && { borderColor: plan.color, borderWidth: 2, backgroundColor: '#252A36' }
              ]}
            >
              {/* İndirim/Tag Rozeti */}
              {plan.tag && (
                <View style={[styles.tagBadge, { backgroundColor: plan.color }]}>
                   <Text style={[styles.tagText, plan.type === 'vip' ? {color:'black'} : {color:'white'}]}>
                     {plan.tag}
                   </Text>
                </View>
              )}

              <View style={styles.cardRow}>
                {/* İkon Kutusu */}
                <View style={[styles.iconBox, { backgroundColor: `${plan.color}20` }]}> 
                   <FontAwesome5 name={plan.icon} size={20} color={plan.color} />
                </View>

                {/* Başlıklar */}
                <View style={styles.cardTexts}>
                  <Text style={styles.planTitle}>{plan.title}</Text>
                  <Text style={styles.planSubtitle}>{plan.subtitle}</Text>
                </View>

                {/* Fiyat */}
                <View style={{alignItems: 'flex-end'}}>
                  <Text style={[styles.priceText, { color: plan.color }]}>₺{plan.price}</Text>
                </View>
              </View>

              {/* Seçili ise Açıklamayı Göster */}
              {isSelected && (
                 <Text style={styles.planDesc}>{plan.desc}</Text>
              )}

              {/* Seçim Radyo Butonu (Görsel) */}
              <View style={styles.radioContainer}>
                 <Ionicons 
                    name={isSelected ? "radio-button-on" : "radio-button-off"} 
                    size={20} 
                    color={isSelected ? plan.color : "#666"} 
                 />
              </View>
            </TouchableOpacity>
          );
        })}

        {/* --- SEÇİLİ PAKETİN DETAYLARI (DİNAMİK) --- */}
        <View style={styles.detailsContainer}>
           <Text style={styles.sectionLabel}>PAKET İÇERİĞİ ({currentPlan.title})</Text>
           <View style={styles.featuresBox}>
              {currentPlan.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                   <Ionicons name="checkmark-circle" size={20} color={currentPlan.color} />
                   <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
           </View>
        </View>

        {/* Güvenlik Notu */}
        <View style={styles.secureBadge}>
           <MaterialCommunityIcons name="lock" size={16} color="#888" />
           <Text style={styles.secureText}>Ödemeniz 256-bit SSL ile korunmaktadır.</Text>
        </View>

        <View style={{ height: 120 }} /> 
      </ScrollView>

      {/* --- SABİT ALT ÖDEME BUTONU --- */}
      <View style={styles.footerContainer}>
        <View style={styles.footerInfo}>
           <Text style={styles.totalLabel}>Toplam Tutar</Text>
           <Text style={styles.totalPrice}>₺{currentPlan.price}</Text>
        </View>
        
        <TouchableOpacity 
          style={[styles.payButton, { backgroundColor: currentPlan.color }]}
          onPress={handlePayment}
        >
           <Text style={[styles.payButtonText, currentPlan.type === 'vip' ? {color: 'black'} : {color:'white'}]}>
             Satın Al
           </Text>
           <MaterialCommunityIcons 
              name="chevron-right" 
              size={24} 
              color={currentPlan.type === 'vip' ? 'black' : 'white'} 
           />
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12 },
  
  content: { paddingHorizontal: 20 },

  titleContainer: { marginVertical: 10, marginBottom: 25 },
  mainTitle: { color: 'white', fontSize: 28, fontWeight: 'bold', lineHeight: 36 },
  subTitle: { color: '#888', fontSize: 14, marginTop: 8 },

  sectionLabel: { color: '#666', fontSize: 12, fontWeight: 'bold', marginBottom: 10, letterSpacing: 1 },

  // PLAN KARTLARI
  planCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
    position: 'relative',
    overflow: 'hidden'
  },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  cardTexts: { flex: 1 },
  planTitle: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  planSubtitle: { color: '#888', fontSize: 13 },
  priceText: { fontSize: 20, fontWeight: 'bold' },
  
  tagBadge: { position: 'absolute', top: 0, right: 0, paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 10 },
  tagText: { fontSize: 10, fontWeight: 'bold' },

  planDesc: { color: '#CCC', fontSize: 13, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  radioContainer: { position: 'absolute', top: 16, right: 16, display: 'none' }, // İsteğe bağlı, tasarımda kalabalık etmesin diye gizledim

  // DETAYLAR
  detailsContainer: { marginTop: 10 },
  featuresBox: { backgroundColor: '#151925', borderRadius: 16, padding: 20 },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  featureText: { color: '#DDD', fontSize: 14, marginLeft: 12 },

  secureBadge: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  secureText: { color: '#888', fontSize: 12, marginLeft: 6 },

  // FOOTER
  footerContainer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#1C1C1E',
    borderTopWidth: 1, borderTopColor: '#333',
    padding: 20,
    paddingBottom: 30, // iPhone alt çubuk için
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'
  },
  footerInfo: { justifyContent: 'center' },
  totalLabel: { color: '#888', fontSize: 12 },
  totalPrice: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  
  payButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 14, paddingHorizontal: 24, borderRadius: 16,
    minWidth: 160,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4.65, elevation: 8
  },
  payButtonText: { fontSize: 16, fontWeight: 'bold', marginRight: 4 }
});