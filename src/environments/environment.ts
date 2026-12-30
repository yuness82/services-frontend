// ************************* replace current port with backend project port *************************
export const environment = {
  production: false,
  name: 'dev',
  // apiUrl: 'http://192.168.70.10:3005/',
  // fileUploaderUrl: 'http://192.168.70.10:3006/',
  // oauthApiUrl: 'http://192.168.70.10:3000/api/',
  socketUrl: 'http://localhost:3016/',
  fileUploaderUrl: window['fileUploaderUrl'] || 'http://localhost:3006/',
  dockerizedProduct: 'http://localhost:6060',
  systemSecret: 'http://localhost:6070',
  apexLogicalPreceptionist: 'http://localhost:6080',
  frontUrl: window['frontUrl'] || 'http://localhost:4300',
  apiUrl: window['apiUrl'] || 'http://localhost:3020/',
  oauthApiUrl: window['oauthApiUrl'] || 'http://localhost:4000/api/',
  originOauthApiUrl: window['originOauthApiUrl'] || 'http://localhost:4000/',

};
