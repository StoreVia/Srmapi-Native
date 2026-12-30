const withGoogle = require('@react-native-google-signin/google-signin/app.plugin.js').default;

module.exports = function withGoogleSignIn(config) {
  const clientId = process.env.EXPO_PUBLIC_IOS_CLIENT_ID;
  return withGoogle(config, { iosDependencyManager: 'spm', ...(clientId ? { iosUrlScheme: clientId.split('.').reverse().join('.') } : {}) });
};