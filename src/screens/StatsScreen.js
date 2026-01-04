import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions,
  StatusBar
} from 'react-native';
import { MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit'; // Az önce kurduğumuz kütüphane
import colors from '../constants/colors';

const screenWidth = Dimensions.get('window').width;

export default function StatsScreen() {
  const [selectedTab, setSelectedTab] = useState('Hafta');

  // Grafik Verileri (Tasarımındaki değerler)
  const chartData = {
    labels: ["Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
    datasets: [
      {
        data: [82.5, 81.2, 80.8, 79.5, 79.1, 78.5],
        color: (opacity = 1) => `rgba(113, 66, 255, ${opacity})`, // Çizgi Rengi (Mor)
        strokeWidth: 3 
      }
    ]
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      {/* --- HEADER --- */}
      <View style={styles.header}>
        <TouchableOpacity>
           <MaterialCommunityIcons name="arrow-left" size={24} color="#BBB" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>İlerleme ve İstatistikler</Text>
        <TouchableOpacity>
           <MaterialCommunityIcons name="dots-vertical" size={24} color="#BBB" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* --- TOGGLE MENU (Hafta / Ay / Yıl) --- */}
        <View style={styles.toggleContainer}>
          {['Hafta', 'Ay', 'Yıl'].map((tab) => (
            <TouchableOpacity 
              key={tab} 
              style={[styles.toggleButton, selectedTab === tab && styles.toggleButtonActive]}
              onPress={() => setSelectedTab(tab)}
            >
              <Text style={[styles.toggleText, selectedTab === tab && styles.toggleTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* --- BÜYÜK KART (Toplam Antrenman) --- */}
        <View style={styles.largeCard}>
          <View>
            <Text style={styles.cardLabel}>Toplam Antrenman Sayısı</Text>
            <View style={styles.valueRow}>
              <Text style={styles.largeValue}>24</Text>
              <Text style={styles.growthText}>+8%</Text>
            </View>
            <Text style={styles.subLabel}>Bu hafta</Text>
          </View>
          <View style={styles.iconBoxPurple}>
             <MaterialCommunityIcons name="dumbbell" size={24} color="white" />
          </View>
        </View>

        {/* --- KÜÇÜK KARTLAR (Süre ve Kalori) --- */}
        <View style={styles.row}>
          {/* Süre Kartı */}
          <View style={styles.smallCard}>
            <View style={styles.cardHeader}>
               <Text style={styles.cardLabel}>Toplam Süre</Text>
               <View style={styles.miniIconPurple}>
                 <MaterialCommunityIcons name="clock-time-four" size={16} color="#BCA4FF" />
               </View>
            </View>
            <Text style={styles.midValue}>18 <Text style={styles.unit}>saat</Text></Text>
            <Text style={styles.subLabel}>Bu hafta</Text>
          </View>

          {/* Kalori Kartı */}
          <View style={styles.smallCard}>
             <View style={styles.cardHeader}>
               <Text style={styles.cardLabel}>Yakılan Kalori</Text>
               <View style={styles.miniIconOrange}>
                 <FontAwesome5 name="fire" size={14} color="#FFCC00" />
               </View>
            </View>
            <Text style={styles.midValue}>2.4k <Text style={styles.unit}>kcal</Text></Text>
            <Text style={styles.subLabel}>Bu hafta</Text>
          </View>
        </View>

        {/* --- GRAFİK KARTI (Vücut Ağırlığı) --- */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
             <Text style={styles.chartTitle}>Vücut Ağırlığı Değişimi</Text>
             <Text style={styles.chartSubtitle}>Son 6 Ay</Text>
          </View>
          
          <LineChart
            data={chartData}
            width={screenWidth - 64} // Ekran genişliğine göre ayarla
            height={180}
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: colors.surface,
              backgroundGradientFrom: colors.surface,
              backgroundGradientTo: colors.surface,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(142, 142, 147, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: {
                r: "4",
                strokeWidth: "2",
                stroke: "#6B42FF"
              }
            }}
            bezier // Eğri çizgi olması için
            style={{
              marginVertical: 8,
              borderRadius: 16
            }}
          />
        </View>

        {/* --- HEDEF TAKİBİ --- */}
        <Text style={styles.sectionTitle}>Hedef Takibi</Text>
        
        {/* Hedef 1: Kilo Verme */}
        <View style={styles.goalRow}>
           <View style={[styles.goalIcon, { backgroundColor: 'rgba(107, 66, 255, 0.15)' }]}>
              <MaterialCommunityIcons name="scale-bathroom" size={24} color="#6B42FF" />
           </View>
           <View style={styles.goalInfo}>
              <View style={styles.goalTexts}>
                 <Text style={styles.goalTitle}>Kilo Verme</Text>
                 <Text style={styles.goalTarget}>78.5 kg / 75 kg</Text>
              </View>
              <Text style={styles.goalSubtitle}>75 kg hedefi</Text>
              {/* Progress Bar */}
              <View style={styles.progressBarBg}>
                 <View style={[styles.progressBarFill, { width: '80%', backgroundColor: '#6B42FF' }]} />
              </View>
           </View>
        </View>

        {/* Hedef 2: Haftalık Antrenman */}
        <View style={styles.goalRow}>
           <View style={[styles.goalIcon, { backgroundColor: 'rgba(157, 0, 255, 0.15)' }]}>
              <MaterialCommunityIcons name="calendar-check" size={24} color="#9D00FF" />
           </View>
           <View style={styles.goalInfo}>
              <View style={styles.goalTexts}>
                 <Text style={styles.goalTitle}>Haftalık Antrenman</Text>
                 <Text style={styles.goalTarget}>4/5 gün</Text>
              </View>
              <Text style={styles.goalSubtitle}>5 gün hedefi</Text>
              <View style={styles.progressBarBg}>
                 <View style={[styles.progressBarFill, { width: '80%', backgroundColor: '#9D00FF' }]} />
              </View>
           </View>
        </View>

        {/* Hedef 3: Su Tüketimi */}
        <View style={styles.goalRow}>
           <View style={[styles.goalIcon, { backgroundColor: 'rgba(255, 174, 0, 0.15)' }]}>
              <MaterialCommunityIcons name="water" size={24} color="#FFCC00" />
           </View>
           <View style={styles.goalInfo}>
              <View style={styles.goalTexts}>
                 <Text style={styles.goalTitle}>Su Tüketimi</Text>
                 <Text style={styles.goalTarget}>2.1L</Text>
              </View>
              <Text style={styles.goalSubtitle}>2.5L hedefi</Text>
              <View style={styles.progressBarBg}>
                 <View style={[styles.progressBarFill, { width: '70%', backgroundColor: '#FFCC00' }]} />
              </View>
           </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  // Toggle
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#151925',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#6B42FF', // Mor aktif renk
  },
  toggleText: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  toggleTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  // Büyük Kart
  largeCard: {
    backgroundColor: '#151925',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  largeValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginRight: 8,
  },
  growthText: {
    color: colors.success,
    fontWeight: 'bold',
    fontSize: 14,
  },
  subLabel: {
    color: '#666',
    fontSize: 12,
  },
  iconBoxPurple: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(107, 66, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Küçük Kartlar
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  smallCard: {
    width: '48%',
    backgroundColor: '#151925',
    borderRadius: 20,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  miniIconPurple: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(107, 66, 255, 0.15)',
  },
  miniIconOrange: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 174, 0, 0.15)',
  },
  midValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  unit: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: 'normal',
  },
  // Grafik Kartı
  chartCard: {
    backgroundColor: '#151925',
    borderRadius: 24,
    padding: 16,
    marginBottom: 24,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  chartTitle: {
    color: colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  chartSubtitle: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  // Hedef Takibi
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  goalIcon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  goalInfo: {
    flex: 1,
  },
  goalTexts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  goalTitle: {
    color: colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 15,
  },
  goalTarget: {
    color: colors.textPrimary, // veya ilgili renk
    fontWeight: 'bold',
  },
  goalSubtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 8,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    width: '100%',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
});