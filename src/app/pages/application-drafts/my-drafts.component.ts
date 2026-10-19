import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ApplicationDraftClient, DraftListItem, DraftOperation } from './application-draft.component';
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, HttpClientModule, RouterModule, PageFrameComponent],
    styleUrls: ['../../foundation/ui/application-workspace.scss'],
    template: ` <loan-page-frame
        title="پیش‌نویس‌های من"
        description="پیش‌نویس‌های دارای مالکیت و دسترسی تأییدشده؛ اتصال IAM تولیدی هنوز مسدود است."
        [loading]="loading"
        [error]="error"
    >
        <form (ngSubmit)="load(0)">
            <label for="draft-state">وضعیت</label
            ><select id="draft-state" name="state" [(ngModel)]="state" [disabled]="loading">
                <option value="active">فعال</option>
                <option value="archived">بایگانی‌شده</option>
                <option value="all">همه</option>
            </select>
            <label for="draft-product-filter">مرجع نوع وام</label
            ><input
                id="draft-product-filter"
                name="product"
                [(ngModel)]="product"
                maxlength="256"
                [disabled]="loading"
            />
            <button type="submit" [disabled]="loading">بازیابی فهرست</button>
        </form>
        <p *ngIf="loaded && !items.length && !error" role="status">پیش‌نویسی در این فیلتر یافت نشد.</p>
        <table *ngIf="items.length">
            <caption>
                پیش‌نویس‌های قابل دسترسی
            </caption>
            <thead>
                <tr>
                    <th scope="col">نوع وام و مرجع پرونده</th>
                    <th scope="col">یادداشت پیش‌نویس</th>
                    <th scope="col">نسخه</th>
                    <th scope="col">وضعیت</th>
                    <th scope="col">ادامه / بازیابی</th>
                </tr>
            </thead>
            <tbody>
                <tr *ngFor="let draft of items">
                    <td>
                        {{ loanTypeTitles[draft.loanTypeRef] || draft.loanTypeRef }}
                        <details class="advanced-panel">
                            <summary>شناسه فنی</summary>
                            <bdi>{{ draft.id }}</bdi>
                        </details>
                    </td>
                    <td>
                        <details *ngIf="draft.notes; else noNotes">
                            <summary>{{ draft.notes.slice(0, 60) }}{{ draft.notes.length > 60 ? '…' : '' }}</summary>
                            <p>{{ draft.notes }}</p>
                        </details>
                        <ng-template #noNotes>توضیحی ثبت نشده است</ng-template>
                    </td>
                    <td>{{ draft.revision }}</td>
                    <td>
                        <span class="status-pill">{{
                            draft.lifecycle === 'archived' ? 'بایگانی‌شده؛ سابقه محفوظ' : 'قابل ادامه'
                        }}</span>
                    </td>
                    <td>
                        <a [routerLink]="[draftBase, draft.id]">{{
                            draft.lifecycle === 'archived' ? 'مشاهده سابقه' : 'بازکردن و ادامه'
                        }}</a>
                        <button
                            *ngIf="draft.lastOperationId"
                            type="button"
                            (click)="recover(draft.lastOperationId)"
                            [disabled]="recovering"
                        >
                            نتیجه آخرین عملیات
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
        <nav aria-label="صفحه‌بندی پیش‌نویس">
            <button type="button" (click)="load(offset - 20)" [disabled]="loading || offset === 0">قبلی</button
            ><button type="button" (click)="load(offset + 20)" [disabled]="loading || !hasMore">بعدی</button>
        </nav>
        <form (ngSubmit)="recover(operationId)">
            <label for="draft-operation">شناسه پیگیری عملیات نامعلوم</label
            ><input
                id="draft-operation"
                name="operation"
                [(ngModel)]="operationId"
                required
                [disabled]="recovering"
            /><button type="submit" [disabled]="recovering || !operationId">استعلام نتیجه؛ بدون ثبت مجدد</button>
        </form>
        <p *ngIf="recovering" role="status">در حال استعلام نتیجه...</p>
        <p *ngIf="recoveryError" role="alert">{{ recoveryError }}</p>
        <section *ngIf="operation" aria-label="نتیجه عملیات">
            <p role="status">
                عملیات ثبت شده است. نسخه نتیجه اولیه: {{ operation.result.revision }}؛ نسخه فعلی:
                {{ operation.currentRevision }}؛ وضعیت فعلی:
                {{ operation.currentLifecycle === 'archived' ? 'بایگانی‌شده' : 'پیش‌نویس' }}.
            </p>
            <a [routerLink]="[draftBase, operation.draftId]">بازکردن نسخه فعلی پیش‌نویس</a>
        </section>
    </loan-page-frame>`,
})
export class MyDraftsComponent implements OnInit, OnDestroy {
    loanTypeTitles: Record<string, string> = {};
    items: DraftListItem[] = [];
    state = 'active';
    product = '';
    offset = 0;
    hasMore = false;
    loading = false;
    loaded = false;
    error = '';
    operationId = '';
    operation: DraftOperation | null = null;
    recovering = false;
    recoveryError = '';
    private subscriptions = new Subscription();
    constructor(
        private client: ApplicationDraftClient,
        private router: Router,
    ) {}
    get draftBase() {
        return this.router.url.startsWith('/development/')
            ? '/development/application-drafts'
            : '/loan/applications/drafts';
    }
    ngOnInit() {
        this.load(0);
    }
    load(offset: number) {
        if (this.loading || offset < 0) return;
        this.loading = true;
        this.error = '';
        this.items = [];
        this.hasMore = false;
        this.subscriptions.add(
            this.client
                .list({
                    offset: String(offset),
                    limit: '20',
                    state: this.state,
                    ...(this.product ? { loanTypeRef: this.product } : {}),
                })
                .subscribe({
                    next: (page) => {
                        this.items = page.items;
                        this.offset = page.offset;
                        this.hasMore = page.hasMore;
                        this.loading = false;
                        this.loaded = true;
                    },
                    error: () => {
                        this.loading = false;
                        this.loaded = false;
                        this.error = 'فهرست قابل بازیابی نیست؛ دسترسی معتبر IAM و محدوده متقاضی/منطقه لازم است.';
                    },
                }),
        );
    }
    recover(id: string) {
        if (this.recovering || !id) return;
        this.recovering = true;
        this.recoveryError = '';
        this.operation = null;
        this.operationId = id;
        this.subscriptions.add(
            this.client.recover(id).subscribe({
                next: (value) => {
                    this.operation = value;
                    this.recovering = false;
                },
                error: (e: HttpErrorResponse) => {
                    this.recovering = false;
                    this.recoveryError =
                        e.status === 404
                            ? 'نتیجه قابل دسترسی یافت نشد؛ این پاسخ ثابت نمی‌کند عملیات ثبت نشده است. از ثبت دوباره خودداری کنید.'
                            : 'استعلام نتیجه ممکن نیست؛ دسترسی معتبر و اتصال را بررسی کنید. عملیات جدید ثبت نکنید.';
                },
            }),
        );
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }
}
