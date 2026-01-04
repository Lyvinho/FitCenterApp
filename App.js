import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons'; 
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { UserProvider } from './src/context/UserContext';

// --- EKRAN IMPORTLARI ---
import WelcomeScreen from './src/screens/WelcomeScreen'; // YENİ EKLENEN
import LoginScreen from './src/screens/LoginScreen';
import MemberHome from './src/screens/MemberHome';
import WorkoutScreen from './src/screens/WorkoutScreen';
import DietScreen from './src/screens/DietScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import QRScannerScreen from './src/screens/QRScannerScreen';
import AIScreen from './src/screens/AIScreen';
import TrainerHome from './src/screens/TrainerHome';
import MembershipScreen from './src/screens/MembershipScreen';
import TrainerMembersScreen from './src/screens/TrainerMembersScreen';
import TrainerWorkoutScreen from './src/screens/TrainerWorkoutScreen';
import TrainerMessagesScreen from './src/screens/TrainerMessagesScreen';
import TrainerProfileScreen from './src/screens/TrainerProfileScreen';
import colors from './src/constants/colors';
import TrainerNotificationsScreen from './src/screens/TrainerNotificationsScreen';
import TrainerPaymentsScreen from './src/screens/TrainerPaymentsScreen';
import TrainerHelpScreen from './src/screens/TrainerHelpScreen';
import TrainerSettingsScreen from './src/screens/TrainerSettingsScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import TrainerMemberDetailScreen from './src/screens/TrainerMemberDetailScreen';
import TrainerWorkoutCreateScreen from './src/screens/TrainerWorkoutCreateScreen';
import TrainerDietScreen from './src/screens/TrainerDietScreen';
import PhysicalInfoScreen from './src/screens/PhysicalInfoScreen';
import AccountSettingsScreen from './src/screens/AccountSettingsScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import HelpSupportScreen from './src/screens/HelpSupportScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import TrainerChatScreen from './src/screens/TrainerChatScreen';
import TrainerLoginScreen from './src/screens/TrainerLoginScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import TrainerMemberDietCreateScreen from './src/screens/TrainerMemberDietCreateScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// --- ALT MENÜ (TAB BAR) ---
function MemberTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1C1C1E',
          borderTopColor: '#2C2C2E',
          height: 60,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#8E8E93',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Ana Sayfa') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Egzersiz') iconName = focused ? 'barbell' : 'barbell-outline';
          else if (route.name === 'Fiziksel Bilgi') return <MaterialCommunityIcons name="tape-measure" size={size} color={color} />;
          else if (route.name === 'Profil') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Ana Sayfa" component={MemberHome} />
      <Tab.Screen name="Egzersiz" component={WorkoutScreen} />
      <Tab.Screen name="Fiziksel Bilgi" component={PhysicalInfoScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// --- ANA UYGULAMA ---
export default function App() {
  return (
    <UserProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Welcome">
          
          {/* 1. BAŞLANGIÇ EKRANI (Welcome) */}
          <Stack.Screen name="Welcome" component={WelcomeScreen} />

          {/* 2. GİRİŞ EKRANLARI */}
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="TrainerLogin" component={TrainerLoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />

          {/* 3. ÜYE EKRANLARI */}
          <Stack.Screen name="MemberDashboard" component={MemberTabs} />
          <Stack.Screen name="DietPlan" component={DietScreen} />
          <Stack.Screen name="QRScanner" component={QRScannerScreen} />
          <Stack.Screen name="AI" component={AIScreen} />
          <Stack.Screen name="Membership" component={MembershipScreen} />
          <Stack.Screen name="AccountSettings" component={AccountSettingsScreen} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen name="HelpSupport" component={HelpSupportScreen} />
          <Stack.Screen name="Privacy" component={PrivacyScreen} />
          <Stack.Screen name="Payment" component={PaymentScreen} />

          {/* 4. ANTRENÖR EKRANLARI */}
          <Stack.Screen name="TrainerHome" component={TrainerHome} />
          <Stack.Screen name="TrainerMembers" component={TrainerMembersScreen} />
          <Stack.Screen name="TrainerWorkout" component={TrainerWorkoutScreen} />
          <Stack.Screen name="TrainerMessages" component={TrainerMessagesScreen} />
          <Stack.Screen name="TrainerProfile" component={TrainerProfileScreen} />
          <Stack.Screen name="TrainerSettings" component={TrainerSettingsScreen} />
          <Stack.Screen name="TrainerNotifications" component={TrainerNotificationsScreen} />
          <Stack.Screen name="TrainerPayments" component={TrainerPaymentsScreen} />
          <Stack.Screen name="TrainerHelp" component={TrainerHelpScreen} />
          <Stack.Screen name="TrainerMemberDetail" component={TrainerMemberDetailScreen} />
          <Stack.Screen name="TrainerWorkoutCreate" component={TrainerWorkoutCreateScreen} />
          <Stack.Screen name="TrainerDiet" component={TrainerDietScreen} />
          <Stack.Screen name="TrainerChat" component={TrainerChatScreen} />
          <Stack.Screen name="TrainerMemberDietCreate" component={TrainerMemberDietCreateScreen} />

        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}