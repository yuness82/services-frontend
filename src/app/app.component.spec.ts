import { Subject } from 'rxjs';
import { NavigationError, NavigationStart } from '@angular/router';
import { AppComponent } from './app.component';

describe('Application navigation failure presentation', () => {
    it('shows a safe failure state and cleans up subscriptions without changing authentication', () => {
        const events = new Subject<any>();
        const actions = new Subject<any>();
        const toasts = new Subject<any>();
        const component = new AppComponent({ add: () => {} } as any,
            { toastObservable: toasts } as any, { events } as any,
            { onAction: actions } as any, {} as any);
        component.ngOnInit();
        events.next(new NavigationError(1, '/dashboard', new Error('private upstream detail')));
        expect(component.navigationFailed).toBeTrue();
        events.next(new NavigationStart(2, '/dashboard'));
        expect(component.navigationFailed).toBeFalse();
        component.ngOnDestroy();
        events.next(new NavigationError(2, '/dashboard', new Error('network')));
        expect(component.navigationFailed).toBeFalse();
        expect(actions.observed).toBeFalse();
        expect(toasts.observed).toBeFalse();
    });
});
