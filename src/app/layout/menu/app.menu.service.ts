import { ApiClientService } from '@/@services/api-client.service';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class MenuService {
    menus = new BehaviorSubject<any>(null);

    constructor(private apiClientService: ApiClientService) {}

    getMenu() {
        return this.apiClientService.get('oauth/client/system/menu');
    }
    getCurrentMenu(): Observable<any> {
        return this.menus;
    }
    setCurrentMenu(menu) {
        return this.menus.next(menu);
    }
}
