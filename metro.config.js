const { getDefaultConfig } = require('expo/metro-config');

// Firebase's modular SDK breaks under Metro's package.json "exports"
// resolution ("Component auth has not been registered yet"). Keep this
// file — deleting it brings that error back.
const config = getDefaultConfig(__dirname);
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
