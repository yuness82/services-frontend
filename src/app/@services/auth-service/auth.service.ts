import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserManager, WebStorageStateStore } from 'oidc-client';
import { environment } from 'src/environments/environment';
import { ReplaySubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private userManager: UserManager;
  public user: User | null = null;
  private readonly authentication = new ReplaySubject<User | null>(1);
  readonly authentication$ = this.authentication.asObservable();
  readonly initialized: Promise<void>;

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
    this.userManager.events.addUserLoaded(user => this.setUser(user));
    this.userManager.events.addUserUnloaded(() => this.setUser(null));
    this.userManager.events.addAccessTokenExpired(() => this.authentication.next(null));
    this.initialized = this.loadUser().catch(() => this.setUser(null));
  }

  private async loadUser() {
    this.setUser(await this.userManager.getUser());
  }

  private setUser(user: User | null): void {
    this.user = user;
    this.authentication.next(user && !user.expired && user.access_token ? user : null);
  }

  login(next?: string) {
    if (next) localStorage.setItem('currentUrl', next);
    return this.userManager.signinRedirect();
  }

  async completeLogin(): Promise<string | null> {
    // Finish restoration before the callback publishes the newly validated user.
    await this.initialized;
    try {
      const user = await this.userManager.signinRedirectCallback();
      if (!user || user.expired || !user.access_token) {
        throw new Error('Invalid callback session');
      }
      this.setUser(user);
      const currentUrl = localStorage.getItem('currentUrl');
      localStorage.removeItem('currentUrl');
      return currentUrl?.startsWith('/') && !currentUrl.startsWith('//')
        ? currentUrl : '/loan/dashboard';
    } catch {
      this.setUser(null);
      await this.userManager.removeUser();
      await this.router.navigateByUrl('/', { replaceUrl: true });
      return null;
    }
  }

  logout() {
    this.setUser(null);
    localStorage.removeItem('currentUrl');
    sessionStorage.removeItem('isLoginBefor');
    this.userManager.signoutRedirect();
  }

  async completeLogout() {
    await this.userManager.signoutRedirectCallback();
  }

  get isAuthenticated(): boolean {
    return this.user != null && !this.user.expired && !!this.user.access_token;
  }

  get accessToken(): string | null {
    return this.isAuthenticated ? this.user!.access_token : null;
  }
  async refreshToken() {
    try {
      await this.userManager.signinSilent();
      this.setUser(await this.userManager.getUser());
    } catch (err) {
      // Silent renewal failed
      throw err;
    }
  }
}
