const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
test('local-only notifications keep native scheduling without requiring APNs signing', () => {
  const expoRoot = path.dirname(require.resolve('expo/package.json'));
  const raw = execFileSync(process.execPath, [path.join(expoRoot, 'bin/cli'), 'config', '--type', 'introspect', '--json'], {
    cwd: path.resolve(__dirname, '..'), encoding: 'utf8', env: { ...process.env, CI: '1' }, maxBuffer: 10 * 1024 * 1024,
  });
  const config = JSON.parse(raw);
  const ios = config._internal.modResults.ios;
  const astryx = config.plugins.find(plugin => plugin[0] === '@astryxdesign/react-native-expo');
  assert.deepEqual(astryx?.[1].capabilities, []);
  assert.equal(config.ios.bundleIdentifier, 'jp.jinsei.app');
  for (const permission of ['NSCameraUsageDescription', 'NSMicrophoneUsageDescription', 'NSPhotoLibraryUsageDescription']) {
    assert.equal(ios.infoPlist[permission], undefined);
  }
  assert.equal(ios.infoPlist.CFBundleAllowMixedLocalizations, true, 'system screens follow the device language');
  assert.equal(ios.infoPlist.NSCalendarsFullAccessUsageDescription, undefined);
  assert.match(ios.infoPlist.NSCalendarsUsageDescription, /カレンダーに追加/);
  assert.match(ios.infoPlist.NSRemindersUsageDescription, /使いません/);
  assert.ok(config.android.blockedPermissions.includes('android.permission.READ_CALENDAR'));
  assert.ok(config.android.blockedPermissions.includes('android.permission.WRITE_CALENDAR'));
  assert.equal(ios.entitlements['aps-environment'], undefined);
  assert.ok(!(ios.infoPlist.UIBackgroundModes ?? []).includes('remote-notification'));
  const root = path.dirname(require.resolve('expo-notifications/package.json'));
  const modules = JSON.parse(fs.readFileSync(path.join(root, 'expo-module.config.json'), 'utf8'));
  assert.ok(modules.apple.modules.includes('SchedulerModule'));
  assert.ok(modules.apple.modules.includes('PermissionsModule'));
});
