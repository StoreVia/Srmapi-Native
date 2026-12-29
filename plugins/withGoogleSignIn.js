const withGoogle = require('@react-native-google-signin/google-signin/app.plugin.js').default;

module.exports = function withGoogleSignIn(config) {
  const clientId = config.extra?.insights?.iosClientId;
  return withGoogle(config, { iosDependencyManager: 'spm', ...(clientId ? { iosUrlScheme: clientId.split('.').reverse().join('.') } : {}) });
};