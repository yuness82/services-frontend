import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { IDataBusAction } from '../@interfaces/system-interfaces/DataBus.interface';

@Injectable({
  providedIn: 'root'
})
export class DataBusService {
  private _dataBus: BehaviorSubject<IDataBusAction> = new BehaviorSubject<IDataBusAction>(null);
  constructor() { }

  get onAction(): Observable<IDataBusAction> {
    return this._dataBus.asObservable();
  }

  addAction(action: IDataBusAction): void {
    this._dataBus.next(action);
  }

  get latestAction(): IDataBusAction {
    return this._dataBus.getValue()
  }

  clear(): void {
    this._dataBus.next(null);
  }
}
