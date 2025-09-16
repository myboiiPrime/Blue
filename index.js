/**
 * @format
 */

// Suppress Firebase modular API deprecation warnings globally
if (typeof globalThis !== 'undefined') {
  globalThis.RNFB_SILENCE_MODULAR_DEPRECATION_WARNINGS = true;
}

import 'react-native-gesture-handler';
import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {enableScreens} from 'react-native-screens';

// Enable react-native-screens
enableScreens();

AppRegistry.registerComponent(appName, () => App);
