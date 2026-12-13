import { Subject } from 'rxjs';
import { NavigationError, NavigationStart } from '@angular/router';
import { AppComponent } from './app.component';
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MessageService, PrimeNGConfig } from 'primeng/api';
import { DataBusService } from './@services/data-bus.service';
import { ToastService } from './@services/toast.service';

@Component({selector:'loan-request-status',template:''}) class StatusStub {}
@Component({selector:'p-toast',template:'',inputs:['position','key']}) class ToastStub {}

describe('Application navigation failure presentation', () => {
    it('renders a Persian retry action without exposing the upstream error',async()=>{
        const events=new Subject<any>();
        await TestBed.configureTestingModule({declarations:[AppComponent,StatusStub,ToastStub],
            imports:[CommonModule,RouterModule,ButtonModule],providers:[
                {provide:Router,useValue:{events}},{provide:MessageService,useValue:{add:()=>{}}},
                {provide:PrimeNGConfig,useValue:{}},{provide:DataBusService,useValue:{onAction:new Subject()}},
                {provide:ToastService,useValue:{toastObservable:new Subject()}},
            ]}).compileComponents();
        const f=TestBed.createComponent(AppComponent);f.detectChanges();
        events.next(new NavigationError(1,'/dashboard',new Error('PRIVATE_UPSTREAM_DETAIL')));f.detectChanges();
        expect(f.nativeElement.querySelector('[role="alert"]').textContent).toContain('بارگذاری صفحه انجام نشد');
        expect(f.nativeElement.querySelector('button').textContent).toContain('تلاش دوباره');
        expect(f.nativeElement.textContent).not.toContain('PRIVATE_UPSTREAM_DETAIL');f.destroy();
    });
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
