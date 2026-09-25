import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserManager, WebStorageStateStore } from 'oidc-client';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private userManager: UserManager;
  public user: User | null = null;

  constructor(private router: Router) {
    const config = {
      authority: environment.originOauthApiUrl,
      client_id: '21',
      redirect_uri: environment.frontUrl + '/#/signin-oidc',
      post_logout_redirect_uri: window.location.origin,
      response_type: 'code',
      scope: 'openid profile',
      loadUserInfo: false,
      userStore: new WebStorageStateStore({ store: window.localStorage }),
    };

    this.userManager = new UserManager(config);

    // Load user on service init
    this.loadUser();
  }

  private async loadUser() {
    this.user = await this.userManager.getUser();
  }

  login(next?: string) {
    if (next) localStorage.setItem('currentUrl', next);
    return this.userManager.signinRedirect();
  }

  async completeLogin() {
    const currentUrl = localStorage.getItem('currentUrl') || '/dashboard';
    this.userManager.signinRedirectCallback().then(
      (user) => {
        this.user = user;
        this.router.navigateByUrl(currentUrl);
      },
      () => {
        this.router.navigateByUrl('/');
      }
    );
  }

  logout() {
    localStorage.removeItem('currentUrl');
    sessionStorage.removeItem('isLoginBefor');
    this.userManager.signoutRedirect();
  }

  async completeLogout() {
    await this.userManager.signoutRedirectCallback();
  }

  get isAuthenticated(): boolean {
    return this.user != null && !this.user.expired;
  }

  get accessToken(): string | null {
    return this.user?.access_token ?? null;
  }
  async refreshToken() {
    try {
      await this.userManager.signinSilent();
      this.user = await this.userManager.getUser();
    } catch (err) {
      // Silent renewal failed
      throw err;
    }
  }
}
