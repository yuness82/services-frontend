import { Location } from '@angular/common';
import { SystemResourceService } from '../../@services/system-id.service';
import { LayoutService } from '../../layout/service/app.layout.service';
import { AppLayoutComponent } from '../../layout/app.layout.component';
import { AppTopBarComponent } from '../../layout/topbar/app.topbar.component';
import { Subject } from 'rxjs';
import { filterMenu, normalizeMenuSearch } from '../../layout/menu/menu-presentation';

describe('Persian menu presentation', () => {
    const tree = [{ label: 'مدیریت', items: [{ label: 'وام‌ها', items: [
        { label: 'گروه‌های کارکنان', routerLink: '/loan/configuration/loan-groups' },
        { label: 'انواع وام', routerLink: '/loan/configuration/loan-types' },
    ] }] }];
    it('normalizes Arabic letters, diacritics and spacing for Persian search', () => {
        expect(normalizeMenuSearch('  كَاركنان ي  ')).toBe('کارکنان ی');
        expect(filterMenu(tree, 'گروه هاي')[0].items[0].items.length).toBe(1);
    });
    it('retains the ancestor chain and expands matches without mutating the source', () => {
        const before = JSON.stringify(tree);
        const result = filterMenu(tree, 'کارکنان');
        expect(result[0].expanded).toBeTrue();
        expect(result[0].items[0].items[0].routerLink).toBe('/loan/configuration/loan-groups');
        expect(JSON.stringify(tree)).toBe(before);
        expect(filterMenu(tree, 'مدیریت')[0].items[0].items.length).toBe(2);
        expect(filterMenu(tree, '')).toBe(tree);
        expect(filterMenu(tree, 'absent')).toEqual([]);
    });
});

describe('Nested menu resource resolution', () => {
    let path: string, service: SystemResourceService;
    beforeEach(() => {
        path = '/loan/configuration/loan-groups/7?tab=details';
        service = new SystemResourceService({ path: () => path } as Location);
        service.setSystemResources([{ items: [{ items: [
            { routerLink: '/loan', resourceId: 1 },
            { routerLink: '/loan/configuration/loan-groups', resourceId: 2 },
            { routerLink: '/loan/configuration/loan-types', resourceId: 3 },
        ] }] }]);
    });
    it('resolves a deep resource using its longest complete path', () => {
        expect(service.getSelectedResourceDetails().resourceId).toBe(2);
        expect(service.findResourceIdLink(3)).toBe('/loan/configuration/loan-types');
        expect(service.findResourceIdLink(null)).toBeUndefined();
    });
    it('updates selection after direct navigation and does not match partial segments', () => {
        service.getSelectedResourceDetails(); path = '/loan/configuration/loan-types';
        expect(service.isResourceSame(2)).toBeFalse();
        expect(service.isResourceSame(3)).toBeTrue();
        path = '/loan/configuration/loan-groups-other';
        expect(service.getSelectedResourceDetails().resourceId).toBe(1);
        path = '/dashboard'; expect(service.getSelectedResourceDetails()).toBeUndefined();
    });
    it('clears selection and lookup when the session loses menus', () => {
        service.getSelectedResourceDetails(); service.setSystemResources([]);
        expect(service.getSelectedResourceDetails()).toBeUndefined();
        expect(service.findResourceIdLink(2)).toBeUndefined();
        expect(service.isResourceSame(2)).toBeFalse();
    });
});

describe('Responsive menu visibility', () => {
    it('releases the body scroll lock when closing from the toggle and on teardown', () => {
        const layout = new LayoutService(); spyOn(layout, 'isDesktop').and.returnValue(false);
        const previousDir = document.dir;
        const previousLang = document.documentElement.lang;
        const component = new AppLayoutComponent(layout, { listen: () => () => {} } as any, { events: new Subject() } as any);
        try {
            layout.onMenuToggle(); expect(document.body.classList.contains('blocked-scroll')).toBeTrue();
            layout.onMenuToggle(); expect(document.body.classList.contains('blocked-scroll')).toBeFalse();
            layout.onMenuToggle(); component.ngOnDestroy();
            expect(document.body.classList.contains('blocked-scroll')).toBeFalse();
        } finally {
            document.body.classList.remove('blocked-scroll'); document.dir = previousDir;
            document.documentElement.lang = previousLang;
        }
    });
    it('closes the mobile drawer across a breakpoint and returns focus on Escape', () => {
        const layout = new LayoutService();
        const desktop = spyOn(layout, 'isDesktop').and.returnValue(false);
        const previousDir = document.dir, previousLang = document.documentElement.lang;
        const component = new AppLayoutComponent(layout, { listen: () => () => {} } as any, { events: new Subject() } as any);
        const focus = jasmine.createSpy('focus');
        component.appTopbar = { menuButton: { nativeElement: { focus } } } as any;
        try {
            layout.onMenuToggle(); component.dismissMenus(); expect(focus).toHaveBeenCalled();
            layout.onMenuToggle(); desktop.and.returnValue(true); component.onViewportChange();
            expect(layout.state.staticMenuMobileActive).toBeFalse();
            expect(document.body.classList.contains('blocked-scroll')).toBeFalse();
        } finally {
            component.ngOnDestroy(); document.dir = previousDir; document.documentElement.lang = previousLang;
        }
    });
    it('toggles desktop overlay without changing the saved static sidebar preference', () => {
        const layout = new LayoutService(); spyOn(layout, 'isDesktop').and.returnValue(true);
        layout.config.menuMode = 'overlay';
        expect(layout.menuVisible).toBeFalse(); layout.onMenuToggle();
        expect(layout.menuVisible).toBeTrue();
        expect(layout.state.staticMenuDesktopInactive).toBeFalse();
        layout.onMenuToggle(); expect(layout.menuVisible).toBeFalse();
    });
    it('uses a single mobile visibility state even with overlay selected', () => {
        const layout = new LayoutService(); spyOn(layout, 'isDesktop').and.returnValue(false);
        layout.config.menuMode = 'overlay'; let opened = 0;
        const sub = layout.overlayOpen$.subscribe(() => opened++);
        let closed = 0;
        const closeSub = layout.menuClosed$.subscribe(() => closed++);
        layout.onMenuToggle(); expect(layout.menuVisible).toBeTrue();
        expect(layout.state.overlayMenuActive).toBeFalse(); expect(opened).toBe(1);
        layout.onMenuToggle(); expect(layout.menuVisible).toBeFalse(); expect(closed).toBe(1);
        sub.unsubscribe(); closeSub.unsubscribe();
    });
});

describe('Shell notification cache resilience', () => {
    it('does not crash the shell for malformed or non-array cached notifications', () => {
        const before = localStorage.getItem('systemMessages');
        try {
            for (const value of ['invalid-json', '{}', 'null', '[null,5,{"isRead":true}]']) {
                localStorage.setItem('systemMessages', value);
                const messages = AppTopBarComponent.prototype.getSystemMessages();
                expect(Array.isArray(messages)).toBeTrue();
                expect(messages.every(item => typeof item.isRead === 'boolean')).toBeTrue();
            }
        } finally {
            if (before === null) localStorage.removeItem('systemMessages');
            else localStorage.setItem('systemMessages', before);
        }
    });
});
