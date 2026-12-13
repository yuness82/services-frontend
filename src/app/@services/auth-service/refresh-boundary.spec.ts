import { fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { NEVER, of, throwError } from 'rxjs';
import { HttpInterceptorSerivce } from '../http-interceptor.interceptor';
import { MenuService } from '../../layout/menu/app.menu.service';

describe('authentication requests must settle', () => {
  it('rejects every concurrent request when the shared refresh fails', fakeAsync(() => {
    let reject!: (error: Error) => void;
    const auth = {accessToken:'unit-only', refreshToken:jasmine.createSpy().and.callFake(() =>
      new Promise<void>((_, failure) => reject = failure)), login:jasmine.createSpy()};
    const interceptor = new HttpInterceptorSerivce({} as any, auth as any);
    const failure = new HttpErrorResponse({status:401});
    const handler = {handle:()=>throwError(()=>failure)};
    const errors: unknown[] = [];
    for (const path of ['/menu', '/notifications']) {
      interceptor.intercept(new HttpRequest('GET',path),handler).subscribe({error:e=>errors.push(e)});
    }
    expect(auth.refreshToken).toHaveBeenCalledTimes(1);
    reject(new Error('Refresh rejected'));
    flushMicrotasks();
    expect(errors.length).toBe(2);
    expect(auth.login).toHaveBeenCalledTimes(1);
  }));

  it('retries concurrent requests with the refreshed token', fakeAsync(() => {
    let resolve!: () => void;
    const auth = {accessToken:'old-unit-only', refreshToken:jasmine.createSpy().and.callFake(() =>
      new Promise<void>(done => resolve = done)), login:jasmine.createSpy()};
    const interceptor = new HttpInterceptorSerivce({} as any, auth as any);
    const handler = {handle:(request:HttpRequest<any>) => request.headers.get('Authorization') === 'Bearer new-unit-only'
      ? of(new HttpResponse({status:200})) : throwError(()=>new HttpErrorResponse({status:401}))};
    let completed = 0;
    for (const path of ['/menu', '/notifications']) {
      interceptor.intercept(new HttpRequest('GET',path),handler).subscribe({complete:()=>completed++});
    }
    auth.accessToken='new-unit-only'; resolve(); flushMicrotasks();
    expect(auth.refreshToken).toHaveBeenCalledTimes(1);
    expect(completed).toBe(2);
    expect(auth.login).not.toHaveBeenCalled();
  }));

  it('ends a stalled menu request and permits a new attempt', fakeAsync(() => {
    const api = {get:jasmine.createSpy().and.returnValue(NEVER)};
    const menu = new MenuService(api as any);
    menu.setSession('unit-only');
    let failed = false;
    menu.loadMenu().subscribe({error:()=>failed=true});
    tick(30001);
    expect(failed).toBeTrue();
    api.get.and.returnValue(of({isSuccess:true,data:{isSuccess:true,data:[]}}));
    let retried = false;
    menu.loadMenu().subscribe({next:()=>retried=true});
    expect(retried).toBeTrue();
  }));
});
