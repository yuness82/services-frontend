import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReplaySubject, of } from 'rxjs';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { PanelMenuModule } from 'primeng/panelmenu';
import { ButtonModule } from 'primeng/button';
import { LayoutService } from '../../layout/service/app.layout.service';
import { SystemResourceService } from '../../@services/system-id.service';
import { SecurityContextService } from '../../@services/security-context.service';
import { PermissionService } from '../../@services/permission.service';
import { AuthService } from '../../@services/auth-service/auth.service';
import { AuthGuard } from '../../@services/auth.guard';
import { HttpInterceptorSerivce } from '../../@services/http-interceptor.interceptor';
import { ToastService } from '../../@services/toast.service';
import { MenuService, readAlmasMenus } from '../../layout/menu/app.menu.service';
import { AppMenuComponent } from '../../layout/menu/app.menu.component';
import { environment } from '../../../environments/environment';
import { UserManager } from 'oidc-client';

const nodes = [{ title: 'مدیریت', icon: 'pi pi-folder', children: [
    { title: 'گروه وام', link: '/loan/configuration/loan-groups', icon: 'pi-list', resourceId: null, resourceCode: null, children: [] },
    { title: 'نوع وام', link: '/loan/configuration/loan-types', resourceId: 12, resourceCode: '42' },
] }];
const envelope = (data: any = nodes) => ({ isSuccess: true, statusCode: 200,
    data: { isSuccess: true, statusCode: 200, data } });

describe('real ALMAS menu initialization boundary', () => {
    let state: ReplaySubject<any>, auth: any, http: HttpTestingController, menu: MenuService;
    let component: AppMenuComponent, resources: any, permissions: any;
    const endpoint = environment.apiUrl + 'oauth/client/system/menu';
    const user = { expired: false, access_token: 'test-only-not-real', profile: { iss: 'unit', sub: '7', aud: '21' } };
    const makeComponent = () => new AppMenuComponent({} as any, menu, resources,
        { decodeJwtToken: () => {} } as any, permissions, auth, TestBed.inject(Router));
    beforeEach(() => {
        state = new ReplaySubject<any>(1);
        auth = { authentication$: state.asObservable(), accessToken: null };
        TestBed.configureTestingModule({ imports: [HttpClientTestingModule, RouterTestingModule], providers: [
            { provide: AuthService, useValue: auth },
            { provide: ToastService, useValue: {} },
            { provide: HTTP_INTERCEPTORS, useClass: HttpInterceptorSerivce, multi: true },
        ] });
        http = TestBed.inject(HttpTestingController); menu = TestBed.inject(MenuService);
        resources = { setSystemResources: jasmine.createSpy(), setSelectedResourceDetails: jasmine.createSpy() };
        permissions = { permissionsRoutes: [] };
        component = makeComponent();
    });
    afterEach(() => { component.ngOnDestroy(); state.complete(); http.verify(); });
    const signIn = () => { auth.accessToken = user.access_token; state.next(user); };

    for (const production of [false, true]) it(`waits for auth then sends one real proxy GET, production=${production}`, () => {
        const previous = environment.production; environment.production = production;
        try {
            component.ngOnInit(); http.expectNone(endpoint);
            signIn();
            const request = http.expectOne(endpoint);
            expect(request.request.method).toBe('GET');
            expect(request.request.headers.get('Authorization')).toBe('Bearer ' + user.access_token);
            component.getRoutes(); http.expectNone(endpoint);
            request.flush(envelope());
            expect(component.model.length).toBe(1);
            const child: any = component.model[0].items[0];
            expect(child.label).toBe('گروه وام');
            expect(child.routerLink).toBe(nodes[0].children[0].link);
            expect(child.resourceId).toBeNull(); expect(child.resourceCode).toBeNull();
            expect(child.icon).toBe('pi pi-list'); expect(component.model[0].icon).toBe('pi pi-folder');
            child.command({}); expect(resources.setSelectedResourceDetails).toHaveBeenCalledWith({resourceId:null,link:child.routerLink});
            state.next({ ...user }); component.getRoutes(); http.expectNone(endpoint);
        } finally { environment.production = previous; }
    });
    it('reuses cached menus when the layout is recreated during navigation', () => {
        component.ngOnInit(); signIn(); http.expectOne(endpoint).flush(envelope());
        component.ngOnDestroy(); component = makeComponent(); component.ngOnInit();
        http.expectNone(endpoint); expect(component.model[0].items.length).toBe(2);
    });
    it('explicitly refreshes an empty cached menu without retaining stale grants', () => {
        component.ngOnInit(); signIn(); http.expectOne(endpoint).flush(envelope([]));
        component.getRoutes(true);
        http.expectOne(endpoint).flush(envelope());
        expect(component.model.length).toBe(1);
        component.getRoutes(true);
        expect(component.model).toEqual([]);
        expect(permissions.permissionsRoutes).toEqual([]);
        http.expectOne(endpoint).flush({}, { status: 503, statusText: 'Unavailable' });
        expect(component.visibleModel).toEqual([]);
        component.getRoutes(true);
        http.expectOne(endpoint).flush(envelope());
        expect(component.model.length).toBe(1);
    });
    it('ends a hanging request after 30 seconds and allows another attempt', fakeAsync(() => {
        component.ngOnInit(); signIn(); const request = http.expectOne(endpoint);
        tick(30001);
        expect(request.cancelled).toBeTrue();
        expect(component.loading).toBeFalse();
        expect(component.error).toContain('۳۰');
        component.getRoutes(true); http.expectOne(endpoint).flush(envelope());
        expect(component.error).toBe('');
    }));
    it('opens ancestors of an active nested route without filtering permissions', () => {
        spyOn(TestBed.inject(Router), 'isActive').and.callFake((url: any) => url === nodes[0].children[0].link);
        component.ngOnInit(); signIn(); http.expectOne(endpoint).flush(envelope());
        expect(component.model[0].expanded).toBeTrue();
        const routes = permissions.permissionsRoutes;
        component.query = 'no matching result'; component.updateVisibleMenu();
        expect(component.visibleModel).toEqual([]);
        expect(permissions.permissionsRoutes).toBe(routes);
        component.query = ''; component.updateVisibleMenu();
        expect(component.visibleModel.length).toBe(1);
    });
    it('shares concurrent requests and caches a legitimate empty response', () => {
        menu.setSession('unit'); const first: any[] = [], second: any[] = [];
        menu.loadMenu().subscribe(v => first.push(v)); menu.loadMenu().subscribe(v => second.push(v));
        http.expectOne(endpoint).flush(envelope([]));
        menu.loadMenu().subscribe(v => expect(v).toEqual([])); http.expectNone(endpoint);
        expect(first).toEqual([[]]); expect(second).toEqual([[]]);
    });
    it('shows a failed GET, never loops, and retries only on explicit action', () => {
        component.ngOnInit(); signIn(); http.expectOne(endpoint).flush({}, {status:503,statusText:'Unavailable'});
        expect(component.error).toContain('انجام نشد'); expect(component.loading).toBeFalse();
        expect(component.model).toEqual([]); http.expectNone(endpoint);
        component.getRoutes(); http.expectOne(endpoint).flush(envelope());
        expect(component.error).toBe(''); expect(component.model.length).toBe(1);
    });
    it('distinguishes malformed successful responses from a valid empty menu', () => {
        component.ngOnInit(); signIn(); http.expectOne(endpoint).flush({ data: { data: [] } });
        expect(component.error).toContain('معتبر نیست');
        component.getRoutes(); http.expectOne(endpoint).flush(envelope([]));
        expect(component.error).toBe(''); expect(component.model).toEqual([]);
    });
    it('clears stale menus on logout and refetches for a different authenticated user', () => {
        component.ngOnInit(); signIn(); http.expectOne(endpoint).flush(envelope());
        state.next(null); expect(component.model).toEqual([]); expect(permissions.permissionsRoutes).toEqual([]);
        state.next({...user,profile:{...user.profile,sub:'8'}});
        http.expectOne(endpoint).flush(envelope([])); expect(component.model).toEqual([]);
    });
    it('cancels a pending menu and subscriptions when the layout is destroyed', () => {
        component.ngOnInit(); signIn(); const pending = http.expectOne(endpoint);
        component.ngOnDestroy(); expect(pending.cancelled).toBeTrue();
        state.next({...user,profile:{...user.profile,sub:'8'}}); http.expectNone(endpoint);
    });
    it('never requests menus for missing or expired OAuth state', () => {
        component.ngOnInit(); state.next(null); state.next({...user,expired:true});
        http.expectNone(endpoint); expect(component.authenticated).toBeFalse();
    });
    it('does not generate a Bearer null header', () => {
        menu.getMenu().subscribe(); const request = http.expectOne(endpoint);
        expect(request.request.headers.has('Authorization')).toBeFalse(); request.flush(envelope());
    });
    it('does not turn unsafe links into executable sidebar navigation', () => {
        const mapped = component.mapDataToPrimeMenuItemModel([{title:'bad',link:'//external.invalid'},{title:'bad',link:'/\\external.invalid'}]);
        expect(mapped.every(item=>item.disabled && !item.routerLink)).toBeTrue();
    });
    it('uses the existing canonical editor routes for central legacy bookmarks', () => {
        const mapped = component.mapDataToPrimeMenuItemModel([{ title: 'policy', link: '/loan-rule-engine/rule-engine' }]);
        expect(mapped[0].routerLink).toBe('/loan/configuration/loan-policies');
    });
});

describe('OAuth refresh readiness for menu initialization', () => {
    it('publishes a restored real OIDC session only after getUser completes', async () => {
        let finish: (user:any)=>void;
        spyOn(UserManager.prototype,'getUser').and.returnValue(new Promise(resolve=>finish=resolve));
        const service = new AuthService({} as any), seen: any[] = [];
        const subscription = service.authentication$.subscribe(user=>seen.push(user));
        expect(seen).toEqual([]);
        const restored = {expired:false,access_token:'test-only',profile:{sub:'7',aud:'21'}};
        finish(restored); await service.initialized;
        expect(seen).toEqual([restored]); expect(service.accessToken).toBe('test-only');
        subscription.unsubscribe();
    });
    it('waits for restored auth before routing an authenticated page refresh', async () => {
        let finish: ()=>void;
        const auth:any={initialized:new Promise<void>(resolve=>finish=resolve),accessToken:null,login:jasmine.createSpy()};
        const checking = new AuthGuard(auth).canActivate({} as any,{url:'/loan/configuration/loan-groups'} as any);
        expect(auth.login).not.toHaveBeenCalled(); auth.accessToken='test-only'; finish();
        expect(await checking).toBeTrue(); expect(auth.login).not.toHaveBeenCalled();
    });
    it('rejects failed envelopes and invalid children rather than silently displaying empty menus', () => {
        expect(()=>readAlmasMenus({isSuccess:false,data:{isSuccess:true,data:[]}})).toThrow();
        expect(()=>readAlmasMenus(envelope([{title:'bad',children:{}}]))).toThrow();
    });
});

@Component({ template: '' })
class MenuTargetPage {}

describe('PrimeNG central menu rendering', () => {
    it('renders the real panelMenu template and follows the returned Angular link', async () => {
        const state = new ReplaySubject<any>(1);
        await TestBed.configureTestingModule({
            declarations: [AppMenuComponent, MenuTargetPage],
            imports: [CommonModule, NoopAnimationsModule, PanelMenuModule, ButtonModule,
                RouterTestingModule.withRoutes([{ path: 'loan/configuration/loan-groups', component: MenuTargetPage }])],
            providers: [
                {provide: LayoutService, useValue: {}},
                {provide: AuthService, useValue: {authentication$: state}},
                {provide: MenuService, useValue: {setSession: () => {}, loadMenu: () => of(nodes)}},
                {provide: SystemResourceService, useValue: {setSystemResources: () => {}, setSelectedResourceDetails: () => {}}},
                {provide: SecurityContextService, useValue: {decodeJwtToken: () => {}}},
                {provide: PermissionService, useValue: {}},
            ],
        }).compileComponents();
        const fixture = TestBed.createComponent(AppMenuComponent);
        try {
            fixture.detectChanges();
            state.next({expired:false,access_token:'unit-only',profile:{sub:'7',aud:'21'}});
            fixture.detectChanges();
            expect(fixture.nativeElement.querySelector('p-panelmenu')).not.toBeNull();
            fixture.nativeElement.querySelector('.p-panelmenu-header a').click();
            fixture.detectChanges(); await fixture.whenStable();
            const link = Array.from(fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLAnchorElement>)
                .find(a => a.textContent.includes('گروه وام'));
            expect(link).toBeDefined(); link.click(); await fixture.whenStable();
            expect(TestBed.inject(Router).url).toBe('/loan/configuration/loan-groups');
        } finally { fixture.destroy(); state.complete(); }
    });
});
