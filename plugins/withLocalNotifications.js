const { withEntitlementsPlist } = require('expo/config-plugins');
const withNotifications = require('expo-notifications/app.plugin.js').default;

// The app schedules notifications on-device and never registers for APNs.
// Retain Expo's module configuration while using the existing signing profile.
module.exports = function withLocalNotifications(config) {
  // Expo mods execute in reverse registration order; register cleanup first.
  config = withEntitlementsPlist(config, result => {
    delete result.modResults['aps-environment'];
    return result;
  });
  return withNotifications(config, { enableBackgroundRemoteNotifications: false });
};
