import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CandlestickBackground from '../../components/CandlestickBackground';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

interface LoginScreenProps {
  navigation: any;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setIsLoading(true);
    try {
      console.log('🔵 Real login attempt with:', email);
      
      // Try real backend authentication first
      const response = await api.post('/auth/signin', {
        email: email.trim(),
        password: password
      });
      
      if (response.data && response.data.jwt) {
        console.log('✅ Real login successful, storing JWT token...');
        await login(response.data.jwt);
        console.log('🚀 Navigating to MainApp with real authentication...');
        navigation.navigate('MainApp');
      } else {
        console.log('❌ Login failed - no JWT token received');
        Alert.alert('Error', 'Login failed - invalid response from server');
      }
      
    } catch (error) {
      console.error('❌ Real login error:', error);
      
      // More detailed error handling
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || 'Unknown error';
        
        if (status === 401) {
          Alert.alert('Login Failed', 'Invalid email or password');
        } else if (status === 404) {
          Alert.alert('Account Not Found', 'No account found with this email');
        } else if (status === 500) {
          Alert.alert('Server Error', 'The server is currently unavailable. Please try again later.');
        } else {
          Alert.alert('Login Failed', `Error: ${message}`);
        }
      } else if (error.request) {
        Alert.alert('Connection Error', 'Cannot connect to server. Please check your internet connection.');
      } else {
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Test function to bypass authentication
  const handleTestLogin = async () => {
    try {
      console.log('🚀 Test login - bypassing authentication...');
      await login('test-token-for-development');
      console.log('🚀 Test login successful, navigating to MainApp...');
      navigation.navigate('MainApp');
    } catch (error) {
      console.error('Test login error:', error);
      Alert.alert('Error', 'Test login failed');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <CandlestickBackground opacity={0.5} />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue to Blue</Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity 
            style={styles.forgotPassword}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Test Button for Development */}
          <TouchableOpacity 
            style={styles.testButton}
            onPress={handleTestLogin}
          >
            <Text style={styles.testButtonText}>
              🚀 Test Login (Skip Auth)
            </Text>
          </TouchableOpacity>

          {/* Clear Token Button for Debugging */}
          <TouchableOpacity 
            style={styles.clearButton}
            onPress={async () => {
              try {
                await AsyncStorage.removeItem('token');
                Alert.alert('Success', 'Token cleared! Restart the app to see login screen.');
              } catch (error) {
                Alert.alert('Error', 'Failed to clear token');
              }
            }}
          >
            <Text style={styles.clearButtonText}>
              🗑️ Clear Token (Debug)
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.signupText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
  },
  formContainer: {
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E293B',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#F8FAFC',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#1E3A8A',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#1E3A8A',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#94A3B8',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // New styles for test button
  testButton: {
    backgroundColor: '#F59E0B',
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    borderWidth: 2,
    borderColor: '#D97706',
  },
  testButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // Styles for clear button
  clearButton: {
    backgroundColor: '#EF4444',
    height: 45,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#64748B',
  },
  signupText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
  },
});

export default LoginScreen;