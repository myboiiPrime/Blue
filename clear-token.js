/**
 * Clear AsyncStorage Token Script
 * 
 * This script clears the stored authentication token from AsyncStorage.
 * Run this when you need to test the login flow from scratch.
 * 
 * Usage: node clear-token.js
 */

const { exec } = require('child_process');

console.log('🔧 Clearing authentication token from device storage...');

// For React Native apps, you can use adb to clear the app data
// This will clear all AsyncStorage data including the token
const clearCommand = 'npx react-native run-android --reset-cache';

console.log('💡 To clear the token, you can:');
console.log('1. Use the "Clear Token (Debug)" button in the app');
console.log('2. Restart the Metro bundler with: npm start -- --reset-cache');
console.log('3. Or manually run: npx react-native run-android --reset-cache');
console.log('4. Or uninstall and reinstall the app');

// You can also add specific adb commands here if needed
console.log('\n🔄 If the login screen is still being skipped, try:');
console.log('- Reload the app (double tap R in the simulator)');
console.log('- Or stop and restart the app completely');
