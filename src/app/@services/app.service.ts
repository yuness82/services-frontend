import { ApiClientService } from './api-client.service';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AppService {
  menus = new BehaviorSubject<any>(null)
  isInitial = new BehaviorSubject<boolean>(false)
  apiUrl = ``;
  constructor(private apiClientService: ApiClientService) { }


  ngOnInit(): void {
  }
  getMenu() {
    return this.apiClientService.get("oauth/client/system/menu")
  }
  getCurrentMenu(): Observable<any> {
    return this.menus
  }
  setCurrentMenu(menu) {
    return this.menus.next(menu)
  }



}
