import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  toastSubject = new Subject<any>();
  toastObservable = this.toastSubject.asObservable();
  constructor() { }
}
