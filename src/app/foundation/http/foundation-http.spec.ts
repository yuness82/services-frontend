import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { Subject, of, throwError } from 'rxjs';
import { FoundationHttpInterceptor, isLoanApi } from './foundation-http.interceptor';
import { RequestActivityService } from './request-activity.service';
import { apiErrorMessages } from './api-error';
import { ToastService } from '../../@services/toast.service';
import { environment } from '../../../environments/environment';

describe('shared HTTP UI foundation', () => {
  let activity: RequestActivityService;
  let toast: ToastService;
  let interceptor: FoundationHttpInterceptor;
  let pending: number;
  beforeEach(() => {
    activity = new RequestActivityService(); toast = new ToastService();
    interceptor = new FoundationHttpInterceptor(activity, toast);
    activity.pending$.subscribe(value => pending = value);
  });
  it('starts lazily, tracks concurrent requests and releases on cancellation/completion', () => {
    const response = new Subject<any>();
    const a = interceptor.intercept(new HttpRequest('GET','/fixture'), { handle: () => response });
    expect(pending).toBe(0);
    const one = a.subscribe(); const two = a.subscribe(); expect(pending).toBe(2);
    one.unsubscribe(); expect(pending).toBe(1); response.complete(); expect(pending).toBe(0); two.unsubscribe(); expect(pending).toBe(0);
  });
  it('reports one error and preserves HttpErrorResponse/code for existing callers, without retry', () => {
    const error = new HttpErrorResponse({ status:400, error:{ code:'EXISTING',message:[{property:'amount',message:'مبلغ معتبر نیست'}] } });
    const notify = spyOn(toast.toastSubject,'next');
    const handle = jasmine.createSpy().and.returnValue(throwError(() => error));
    let received: unknown;
    interceptor.intercept(new HttpRequest('POST','/fixture',{}),{handle}).subscribe({error:e=>received=e});
    expect(received).toBe(error); expect(handle).toHaveBeenCalledTimes(1); expect(notify).toHaveBeenCalledTimes(1); expect(pending).toBe(0);
    expect(notify.calls.mostRecent().args[0][0].property).toBe('amount');
  });
  it('releases loading for synchronous handler failure too', () => {
    interceptor.intercept(new HttpRequest('GET','/fixture'),{handle:()=>{throw new Error('failure');}}).subscribe({error:()=>undefined});
    expect(pending).toBe(0);
  });
  it('adds correlation only to own API and leaves authorization unchanged', () => {
    const seen: HttpRequest<unknown>[]=[];
    const handler={handle:(req:HttpRequest<unknown>)=>{seen.push(req);return of(new HttpResponse({status:200}));}};
    interceptor.intercept(new HttpRequest('GET',environment.apiUrl+'fixture'),handler).subscribe();
    interceptor.intercept(new HttpRequest('GET','https://third-party.invalid/fixture'),handler).subscribe();
    if(globalThis.crypto?.randomUUID) expect(seen[0].headers.get('X-Request-Id')).toMatch(/^[0-9a-f-]{36}$/);
    expect(seen[1].headers.has('X-Request-Id')).toBeFalse();
    expect(seen[0].headers.has('Authorization')).toBeFalse();
  });
  it('compares origins and path boundaries, not unsafe string prefixes',()=>{
    expect(isLoanApi('https://api.example.test.evil/loan','https://api.example.test/')).toBeFalse();
    expect(isLoanApi('https://api.example.test/apix','https://api.example.test/api/')).toBeFalse();
    expect(isLoanApi('https://api.example.test/api/items','https://api.example.test/api/')).toBeTrue();
  });
  it('handles JSON/string/array error shapes',()=>{
    for(const message of ['خطای ورودی',['خطای ورودی'],[{message:'خطای ورودی',property:'field'}]]) {
      const result=apiErrorMessages(new HttpErrorResponse({status:400,error:JSON.stringify({message})}));
      expect(result[0].message).toContain('خطای ورودی');
    }
  });
  it('does not expose raw 500 errors or imply failed network requests were rolled back',()=>{
    const failure=apiErrorMessages(new HttpErrorResponse({status:500,error:{message:'password=SECRET'}}));
    expect(JSON.stringify(failure)).not.toContain('SECRET');
    const network=apiErrorMessages(new HttpErrorResponse({status:0}));
    expect(network[0].message).toContain('مشخص نیست');
  });
  it('shows a validated tracking id and readable Persian fallback for English validator errors',()=>{
    const id='81358104-cffb-4c49-a3e5-13bb8d9d479b';
    const result=apiErrorMessages(new HttpErrorResponse({status:400,error:{requestId:id,message:[{property:'count',message:'must be integer'}]}}));
    expect(result[0].message).toContain(id);expect(result[0].property).toBe('count');expect(result[0].message).toContain('معتبر نیست');
  });
});
