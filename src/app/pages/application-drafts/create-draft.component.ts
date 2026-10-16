import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ApplicationDraftClient, DraftView } from './application-draft.component';
import { JourneyClient } from '../application-journey/journey.client';

export interface CreateDraftInput {
  initiationChannel: 'employee' | 'invitation' | 'administrative';
  employeeRef: string;
  beneficiary: { kind: 'employee' | 'dependent'; ref: string };
  loanTypeRef: string;
  calculationDate: string;
  notes: string;
}
@Component({ standalone: true, imports: [CommonModule, FormsModule, HttpClientModule, RouterModule, ButtonModule, PageFrameComponent],
  template: `<loan-page-frame title="ایجاد پیش‌نویس درخواست وام" description="فرم توسعه؛ ایجاد نیازمند قرارداد معتبر IAM/HR و تأیید کانال آغاز است." [loading]="loading" [error]="error">
    <form #form="ngForm" (ngSubmit)="submit(form.valid === true)" *ngIf="!created" aria-describedby="draft-help">
      <p id="draft-help">مراجع واردشده جایگزین تأیید منابع انسانی نیستند. تاریخ به قالب میلادی ISO ارسال می‌شود؛ قانون مؤثر انتخاب نمی‌شود. ثبت نهایی و شماره رسمی درخواست در این فرم وجود ندارد.</p>
      <fieldset [disabled]="loading || !!pending"><legend>مشخصات پیش‌نویس</legend>
        <label for="create-channel">کانال آغاز</label><select id="create-channel" name="channel" [(ngModel)]="input.initiationChannel" required><option value="employee">کارمند</option><option value="invitation">دعوت</option><option value="administrative">ثبت اداری مجاز</option></select>
        <label for="create-employee">مرجع کارمند</label><input id="create-employee" name="employee" [(ngModel)]="input.employeeRef" required maxlength="256">
        <label for="create-kind">ذی‌نفع</label><select id="create-kind" name="kind" [(ngModel)]="input.beneficiary.kind" required><option value="employee">خود کارمند</option><option value="dependent">وابسته / مستمری‌بگیر</option></select>
        <label for="create-beneficiary">مرجع مستقل وابسته / مستمری‌بگیر</label><input id="create-beneficiary" name="beneficiary" [(ngModel)]="input.beneficiary.ref" [required]="input.beneficiary.kind === 'dependent'" [disabled]="input.beneficiary.kind === 'employee'" maxlength="256">
        <label for="create-product">مرجع نوع وام</label><input id="create-product" name="product" [(ngModel)]="input.loanTypeRef" required maxlength="256">
        <button type="button" (click)="loadLoanTypes()">دریافت انواع وام مجاز برای انتخاب</button><label for="create-catalog-product">نوع وام</label><select id="create-catalog-product" name="catalogType" [(ngModel)]="input.loanTypeRef"><option value="">انتخاب کنید</option><option *ngFor="let t of loanTypes" [value]="t.id">{{t.code}} — {{t.title}}</option></select><p>نمایش در کاتالوگ،صلاحیت دریافت یا انتخاب قانون معتبر را اثبات نمی‌کند.</p>
        <label for="create-date">تاریخ مبنای محاسبه</label><input id="create-date" type="date" name="date" [(ngModel)]="input.calculationDate" required>
        <label for="create-notes">توضیحات</label><textarea id="create-notes" name="notes" [(ngModel)]="input.notes" maxlength="10000"></textarea>
        <p *ngIf="form.invalid && form.touched" role="alert">کارمند، نوع وام، تاریخ و در صورت لزوم مرجع مستقل ذی‌نفع را تکمیل کنید.</p>
        <button pButton type="submit" label="ایجاد پیش‌نویس" [disabled]="form.invalid">ایجاد پیش‌نویس</button>
      </fieldset>
    </form>
    <p *ngIf="pending">شناسه پیگیری عملیات: {{pending.operationId}}؛ برای پیگیری در نشست دیگر نگه دارید.</p>
    <button *ngIf="pending && !loading" pButton type="button" (click)="sendPending()">پیگیری همان عملیات</button>
    <p *ngIf="created" role="status">پیش‌نویس ذخیره شد. شناسه فنی: {{created.id}} — شماره رسمی درخواست صادر نشده است.</p>
    <a *ngIf="created" [routerLink]="['/loan/applications/drafts', created.id]">ادامه ویرایش پیش‌نویس</a> <a *ngIf="created" routerLink="/loan/applications">ادامه سفر درخواست وام</a>
  </loan-page-frame>` })
export class CreateDraftComponent implements OnDestroy {
  input: CreateDraftInput = { initiationChannel: 'employee', employeeRef: '', beneficiary: { kind: 'employee', ref: '' }, loanTypeRef: '', calculationDate: '', notes: '' };
  pending: { operationId: string; body: CreateDraftInput } | null = null;
  created: DraftView | null = null; loading = false; error = '';
  private subscriptions = new Subscription();
  loanTypes:{id:string;code:string;title:string}[]=[];
  constructor(private client: ApplicationDraftClient,private journey:JourneyClient) {}
  loadLoanTypes(){this.journey.loanTypes('applicant').subscribe({next:r=>this.loanTypes=r.items,error:()=>{this.loanTypes=[];this.error='انواع وام در دامنه مجاز قابل دریافت نیستند.';}});}
  submit(valid: boolean) {
    if (!valid || this.pending || this.loading || this.created) return;
    const body = { ...this.input, beneficiary: { ...this.input.beneficiary, ref: this.input.beneficiary.kind === 'employee' ? this.input.employeeRef : this.input.beneficiary.ref } };
    this.pending = { operationId: crypto.randomUUID(), body }; this.sendPending();
  }
  sendPending() {
    if (!this.pending || this.loading) return;
    this.loading = true; this.error = '';
    this.subscriptions.add(this.client.create(this.pending).subscribe({ next: result => { this.created = result; this.pending = null; this.loading = false; }, error: (e: HttpErrorResponse) => {
      this.loading = false;
      if (e.status === 400 || e.status === 409) { this.pending = null; this.error = e.status === 409 ? 'عملیات یا پیش‌نویس متعارض است؛ پیش‌نویس موجود را تعیین تکلیف کنید.' : 'ورودی معتبر نیست؛ مشخصات و تاریخ را بررسی کنید.'; }
      else this.error = 'ایجاد تأیید نشده است؛ اتصال معتبر IAM/HR ممکن است در دسترس نباشد یا نتیجه نامعلوم باشد. همان عملیات را پیگیری کنید؛ فرم را بازنشانی نکنید.';
    } }));
  }
  ngOnDestroy() { this.subscriptions.unsubscribe(); }
}
