/**
 * Babel configuration for HealthKitDashboard.
 *
 * Uses the Metro React Native preset. The Reanimated plugin
 * MUST be listed last per the react-native-reanimated docs.
 */
module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    'react-native-reanimated/plugin', // Must be last
  ],
};
