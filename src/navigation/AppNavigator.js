import React from 'react';
import { useLang } from '../context/LanguageContext';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBar } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/theme';
import ChatRequestScreen from '../screens/ChatRequestScreen';
import ChatInboxScreen from '../screens/ChatInboxScreen';
import ChatRoomScreen from '../screens/ChatRoomScreen';
import { usePendingRequestCount } from '../hooks/usePendingRequestCount';
import LoginScreen from '../screens/LoginScreen';
import RoleSelectScreen from '../screens/RoleSelectScreen';
import UniversityProfileScreen from '../screens/UniversityProfileScreen';
import CompanyProfileScreen from '../screens/CompanyProfileScreen';
import CommunityProfileScreen from '../screens/CommunityProfileScreen';
import CreatorProfileScreen from '../screens/CreatorProfileScreen';
import HomeFeedScreen from '../screens/HomeFeedScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import CreateOpportunityScreen from '../screens/CreateOpportunityScreen';
import OpportunityDetailScreen from '../screens/OpportunityDetailScreen';
import CommunitiesScreen from '../screens/CommunitiesScreen';
import CreateCommunityScreen from '../screens/CreateCommunityScreen';
import CommunityDetailScreen from '../screens/CommunityDetailScreen';
import CreateChannelScreen from '../screens/CreateChannelScreen';
import ChannelScreen from '../screens/ChannelScreen';
import PostThreadScreen from '../screens/PostThreadScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import CreateAdScreen from '../screens/CreateAdScreen';
import AdminScreen from '../screens/AdminScreen';
import AdBanner from '../components/AdBanner';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabIcon = {
  HomeTab: '🏠',
  DiscoverTab: '🔎',
  CreateTab: '➕',
  CommunitiesTab: '💬',
  PasarTab: '🛍',
  ProfileTab: '👤',
};

// The ad strip lives in the tab bar itself: always visible on every main
// tab, pinned above the icons, never over the content.
function TabBarWithAd(props) {
  return (
    <View>
      <AdBanner onHousePress={() => props.navigation.navigate('CreateAd')} />
      <BottomTabBar {...props} />
    </View>
  );
}

const headerOpts = {
  headerShown: true,
  title: '',
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.textPrimary,
  headerShadowVisible: false,
};

function Splash() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

function MainTabs() {
	const pending = usePendingRequestCount();
	 const { t } = useLang();
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBarWithAd {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
	tabBarLabel: t(`tab.${route.name}`),
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 11 },
        tabBarIcon: ({ color }) => <Text style={{ fontSize: 18, color }}>{tabIcon[route.name]}</Text>,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeFeedScreen} />
      <Tab.Screen name="DiscoverTab" component={DiscoverScreen} />
      <Tab.Screen name="CreateTab" component={CreateOpportunityScreen} />
      <Tab.Screen name="CommunitiesTab" component={CommunitiesScreen} />
      <Tab.Screen name="PasarTab" component={MarketplaceScreen} />
	<Tab.Screen name="ProfileTab" component={ProfileScreen}
  options={{ tabBarBadge: pending > 0 ? pending : undefined }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, profile, initializing } = useAuth();

  if (initializing) return <Splash />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : profile === undefined ? (
          // Signed in, but the Firestore profile hasn't arrived yet — don't
          // mistake "not loaded yet" for "brand-new account".
          <Stack.Screen name="ProfileLoading" component={Splash} />
        ) : profile === null ? (
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
        ) : !profile.onboarded ? (
          <Stack.Screen
            name="Onboarding"
            component={
              ({
                student: UniversityProfileScreen,
                company: CompanyProfileScreen,
                community: CommunityProfileScreen,
                creator: CreatorProfileScreen,
              })[profile.role] || UniversityProfileScreen
            }
          />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="OpportunityDetail" component={OpportunityDetailScreen} options={headerOpts} />
            <Stack.Screen name="CreateCommunity" component={CreateCommunityScreen} options={headerOpts} />
            <Stack.Screen name="CommunityDetail" component={CommunityDetailScreen} options={headerOpts} />
            <Stack.Screen name="CreateChannel" component={CreateChannelScreen} options={headerOpts} />
            <Stack.Screen name="Channel" component={ChannelScreen} options={headerOpts} />
            <Stack.Screen name="PostThread" component={PostThreadScreen} options={headerOpts} />
		<Stack.Screen name="ChatRequest" component={ChatRequestScreen} options={headerOpts} />
		<Stack.Screen name="ChatInbox" component={ChatInboxScreen} options={headerOpts} />
		<Stack.Screen name="ChatRoom" component={ChatRoomScreen} options={headerOpts} />
            <Stack.Screen name="CreateAd" component={CreateAdScreen} options={headerOpts} />
            <Stack.Screen name="Admin" component={AdminScreen} options={headerOpts} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
