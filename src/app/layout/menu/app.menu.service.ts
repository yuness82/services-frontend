import { ApiClientService } from '@/@services/api-client.service';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, defer, of } from 'rxjs';
import { finalize, map, shareReplay, tap, timeout } from 'rxjs/operators';
import { MenuItemRes } from '@/@interfaces/system-interfaces/MenuItem.interface';

/** Actual loan proxy returns ALMAS ServiceResult.Success(ServiceResult.Success(tree)). */
export function readAlmasMenus(response: any): MenuItemRes[] {
    if (response?.isSuccess !== true || response?.data?.isSuccess !== true ||
        !Array.isArray(response.data.data)) throw new Error('ALMAS_MENU_RESPONSE_INVALID');
    const validate = (nodes: any[]): boolean => nodes.every(node => node &&
        typeof node.title === 'string' &&
        (node.link == null || typeof node.link === 'string') &&
        (node.icon == null || typeof node.icon === 'string') &&
        (node.children == null || (Array.isArray(node.children) && validate(node.children))));
    if (!validate(response.data.data)) throw new Error('ALMAS_MENU_RESPONSE_INVALID');
    return response.data.data;
}

@Injectable({
    providedIn: 'root',
})
export class MenuService {
    private menus = new BehaviorSubject<MenuItemRes[] | null>(null);
    private session: string | null = null;
    private inFlight?: Observable<MenuItemRes[]>;

    constructor(private apiClientService: ApiClientService) {}

    getMenu() {
        return this.apiClientService.get('oauth/client/system/menu');
    }
    setSession(session: string | null): void {
        if (this.session === session) return;
        this.session = session;
        this.inFlight = undefined;
        this.setCurrentMenu(null);
    }
    loadMenu(refresh = false): Observable<MenuItemRes[]> {
        if (this.inFlight) return this.inFlight;
        if (refresh) this.setCurrentMenu(null);
        if (this.menus.value !== null) return of(this.menus.value);
        const session = this.session;
        const request = defer(() => this.getMenu()).pipe(
            timeout({ first: 30000 }),
            map(readAlmasMenus),
            tap(menus => { if (this.session === session) this.setCurrentMenu(menus); }),
            finalize(() => { if (this.inFlight === request) this.inFlight = undefined; }),
            shareReplay({ bufferSize: 1, refCount: true }),
        );
        this.inFlight = request;
        return request;
    }
    getCurrentMenu(): Observable<any> {
        return this.menus;
    }
    setCurrentMenu(menu) {
        return this.menus.next(menu);
    }
}
