import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import TabNavigator from './src/navigation/TabNavigator';
import LoginScreen from './src/screens/Auth/LoginScreen';
import RegisterScreen from './src/screens/Auth/RegisterScreen';
import ForgotPasswordScreen from './src/screens/Auth/ForgotPasswordScreen';
import Welcome from './app/index';
import { notificationService } from './src/services/notificationService';
import { SettingsProvider } from './src/context/SettingsContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';

const Stack = createStackNavigator();

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Safe initialization - won't crash if Firebase isn't configured
    const initNotifications = async () => {
      try {
        const isInitialized = await notificationService.initialize();
        if (isInitialized) {
          console.log('Notifications ready!');
          await notificationService.setupBasicNotifications();
        } else {
          console.log('Notifications will be configured later');
        }
      } catch (error) {
        console.log('Notification initialization skipped:', error);
      }
    };
    
    if (isAuthenticated) {
      initNotifications();
    }
  }, [isAuthenticated]);

  return (
    <NavigationContainer>
      <Stack.Navigator 
        screenOptions={{ headerShown: false }}
        initialRouteName="Welcome"
      >
        {/* Always show Welcome screen first */}
        <Stack.Screen name="Welcome" component={Welcome} />
        
        {/* Auth screens */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        
        {/* Main app */}
        <Stack.Screen name="MainApp" component={TabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;
