// *************** replace project-name with project backend location reverse proxy nginx *****************
export const environment = {
  production: true,
  name: "prod",
  apiUrl: window['apiUrl'],
  fileUploaderUrl: window['fileUploaderUrl'],
  oauthApiUrl: window['oauthApiUrl'],
  originOauthApiUrl: window['originOauthApiUrl'],
  frontUrl: window['frontUrl'] || window.location.origin,
};
