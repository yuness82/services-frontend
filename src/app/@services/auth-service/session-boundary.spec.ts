import { Router } from '@angular/router';
import { User, UserManager } from 'oidc-client';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { AuthGuard } from '../auth.guard';
import { SigningOidcComponent } from '../../oidc-components/signing-oidc.component';

describe('ALMAS session boundaries', () => {
  it('allows a valid restored session without another login redirect', async () => {
    const user = { expired: false, access_token: 'unit-only' } as User;
    spyOn(UserManager.prototype, 'getUser').and.resolveTo(user);
    const redirect = spyOn(UserManager.prototype, 'signinRedirect');
    const auth = new AuthService({} as Router);
    expect(await new AuthGuard(auth).canActivate(null as any, {url:'/dashboard'} as any)).toBeTrue();
    expect(redirect).not.toHaveBeenCalled();
  });

  it('does not publish a callback user until restoration has finished', async () => {
    let restore!: (user: User | null) => void;
    spyOn(UserManager.prototype, 'getUser').and.returnValue(new Promise(resolve => restore = resolve));
    const user = {expired:false, access_token:'unit-only'} as User;
    const callback = spyOn(UserManager.prototype, 'signinRedirectCallback').and.resolveTo(user);
    const auth = new AuthService({} as Router);
    localStorage.setItem('currentUrl', '/loan/applications/drafts');
    try {
      const completing = auth.completeLogin();
      expect(callback).not.toHaveBeenCalled();
      restore(null);
      expect(await completing).toBe('/loan/applications/drafts');
      expect(auth.user).toBe(user);
      expect(auth.isAuthenticated).toBeTrue();
      expect(localStorage.getItem('currentUrl')).toBeNull();
    } finally { localStorage.removeItem('currentUrl'); }
  });

  it('clears stale authentication when callback state validation fails', async () => {
    spyOn(UserManager.prototype, 'getUser').and.resolveTo({expired:false,access_token:'unit-only'} as User);
    spyOn(UserManager.prototype, 'signinRedirectCallback').and.rejectWith(new Error('Invalid state'));
    const remove = spyOn(UserManager.prototype, 'removeUser').and.resolveTo();
    const router = {navigateByUrl:jasmine.createSpy().and.resolveTo(true)};
    const auth = new AuthService(router as any);
    expect(await auth.completeLogin()).toBeNull();
    expect(auth.accessToken).toBeNull();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('does not request protected notifications after a failed callback', async () => {
    const open = jasmine.createSpy('open');
    const navigateByUrl = jasmine.createSpy('navigateByUrl');
    const c = new SigningOidcComponent({completeLogin:async()=>null} as any, {navigateByUrl} as any, {} as any, {open} as any, {} as any);
    await c.ngOnInit();
    expect(open).not.toHaveBeenCalled();
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('denies a restored expired session and redirects with the requested route', async () => {
    const expired = { expired: true, access_token: 'unit-only' } as User;
    spyOn(UserManager.prototype, 'getUser').and.resolveTo(expired);
    const redirect = spyOn(UserManager.prototype, 'signinRedirect').and.resolveTo();
    const auth = new AuthService({} as Router);
    try {
      expect(await new AuthGuard(auth).canActivate(null as any, {url:'/dashboard'} as any)).toBeFalse();
      expect(redirect).toHaveBeenCalledTimes(1);
      expect(auth.accessToken).toBeNull();
    } finally { localStorage.removeItem('currentUrl'); }
  });

  it('waits for the validated callback before opening protected entry notifications', async () => {
    let finish!: (url:string) => void;
    const auth = {completeLogin: () => new Promise<string>(resolve => finish = resolve)};
    const open = jasmine.createSpy('open').and.returnValue({onClose:of()});
    const router = {navigateByUrl: jasmine.createSpy('navigateByUrl')};
    const context = {decodeJwtToken: jasmine.createSpy(), userSecurityContext:{name:'unit',clientId:21}};
    const c = new SigningOidcComponent(auth as any, router as any, context as any, {open} as any, {} as any);
    spyOn(c,'getSessionData').and.returnValue(null);
    const completing = c.ngOnInit();
    (c as any).ngAfterViewInit?.();
    expect(open).not.toHaveBeenCalled();
    finish('/dashboard');
    await completing;
    expect(open).toHaveBeenCalledTimes(1);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard', {replaceUrl:true});
  });
});
