// Test-only screenshot browser. Never referenced by application or production build.
module.exports = config => config.set({
  basePath:'..', frameworks:['jasmine','@angular-devkit/build-angular'],
  plugins:[require('karma-jasmine'),require('karma-chrome-launcher'),require('@angular-devkit/build-angular/plugins/karma')],
  client:{args:process.env.M3_TEST_PORT?[process.env.M3_TEST_PORT,process.env.M3_TEST_EDITOR]:[],jasmine:{random:false},clearContext:false},reporters:['progress'],
  customLaunchers:{UIUXChrome:{base:'ChromeHeadless',flags:['--remote-debugging-port=9224','--window-size=1440,1080','--force-device-scale-factor=1']}},
  browsers:['UIUXChrome'],singleRun:true,browserNoActivityTimeout:120000
});
