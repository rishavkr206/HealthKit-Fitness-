/**
 * Metro bundler configuration for HealthKitDashboard.
 *
 * @see https://facebook.github.io/metro/docs/configuration
 */
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {};

module.exports = mergeConfig(defaultConfig, config);
