import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LocalstorageService {

  constructor() { }

  clear(): void {
    localStorage.clear();
  }

  getToken(): string | null {
    return localStorage.getItem('extended_access_token');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  setToken(accessToken): void {
    localStorage.setItem('extended_access_token', `Bearer ${accessToken}`)
  }

  setItem(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
  
  getItem(key: string): any {
    return JSON.parse(localStorage.getItem(key) || '')
  }

  removeItem(key: string): void {
    localStorage.removeItem(key);
  }
}
