/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
    type: 'jest',
  },
  apps: {
    'ios.sim.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/FlappyMessageApp.app',
      build: 'xcodebuild -workspace ios/FlappyMessageApp.xcworkspace -scheme FlappyMessageApp -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
  },
  devices: {
    'sim.iphone': {
      type: 'ios.simulator',
      device: { type: 'iPhone 15' },
    },
  },
  configurations: {
    'ios.debug': {
      device: 'sim.iphone',
      app: 'ios.sim.debug',
    },
  },
}; 