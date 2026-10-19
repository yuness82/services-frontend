import { CommonModule } from '@angular/common';
import { Component, Injectable, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { environment } from '../../../environments/environment';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import type { CreateDraftInput } from './create-draft.component';

export interface DraftView {
    id: string;
    notes: string;
    revision: string;
    archivedAt: string | null;
    lifecycle?: 'draft' | 'archived';
}
export interface DraftListItem extends DraftView {
    loanTypeRef: string;
    lastOperationId: string | null;
}
export interface DraftOperation {
    operationId: string;
    draftId: string;
    action: string;
    outcome: 'completed';
    result: DraftView;
    currentRevision: string;
    currentLifecycle: 'draft' | 'archived';
}
@Injectable({ providedIn: 'root' })
export class ApplicationDraftClient {
    constructor(private http: HttpClient) {}
    private url(id: string) {
        return `${environment.apiUrl}application-drafts/${encodeURIComponent(id)}`;
    }
    read(id: string) {
        return this.http.get<DraftView>(this.url(id));
    }
    list(query: { offset: string; limit: string; state: string; loanTypeRef?: string }) {
        return this.http.get<{ items: DraftListItem[]; offset: number; limit: number; hasMore: boolean }>(
            `${environment.apiUrl}application-drafts`,
            { params: query },
        );
    }
    recover(operationId: string) {
        return this.http.get<DraftOperation>(
            `${environment.apiUrl}application-drafts/operations/${encodeURIComponent(operationId)}`,
        );
    }
    create(command: { operationId: string; body: CreateDraftInput }) {
        return this.http.post<DraftView>(`${environment.apiUrl}application-drafts`, command.body, {
            headers: { 'Idempotency-Key': command.operationId },
        });
    }
    mutate(
        id: string,
        command: {
            action: 'edit' | 'archive';
            operationId: string;
            body: { expectedRevision: string; notes?: string };
        },
    ) {
        const options = { headers: { 'Idempotency-Key': command.operationId } };
        return command.action === 'archive'
            ? this.http.post<DraftView>(`${this.url(id)}/archive`, command.body, options)
            : this.http.patch<DraftView>(this.url(id), command.body, options);
    }
}
@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        HttpClientModule,
        ButtonModule,
        InputTextareaModule,
        PageFrameComponent,
        EditBoundaryDirective,
    ],
    template: `<loan-page-frame
        title="پیش‌نویس درخواست وام"
        description="ویرایش توضیحات و بایگانی بدون حذف؛ اتصال عملیاتی دسترسی و داده هنوز تأیید نشده است."
        [loading]="loading"
        [error]="error"
    >
        <div loanEditBoundary [pending]="pending">
            <button pButton type="button" label="بازیابی" (click)="load()" [disabled]="loading || !!pending"></button>
            <form data-edit-group="notes" *ngIf="draft" (ngSubmit)="submit('edit')">
                <p>نسخه: {{ draft.revision }}</p>
                <p *ngIf="draft.archivedAt">این پیش‌نویس بایگانی شده است؛ سابقه حفظ می‌شود.</p>
                <label for="draft-notes">توضیحات</label>
                <textarea
                    pInputTextarea
                    id="draft-notes"
                    name="notes"
                    [(ngModel)]="notes"
                    maxlength="10000"
                    [disabled]="loading || !!pending || !!draft.archivedAt"
                ></textarea>
                <button
                    pButton
                    type="submit"
                    label="ذخیره"
                    [disabled]="loading || !!pending || !!draft.archivedAt"
                ></button>
                <button
                    pButton
                    type="button"
                    label="بایگانی بدون حذف"
                    (click)="submit('archive')"
                    [disabled]="loading || !!pending || !!draft.archivedAt"
                ></button>
            </form>
            <p *ngIf="pending">شناسه پیگیری عملیات: {{ pending.operationId }}؛ برای پیگیری در نشست دیگر نگه دارید.</p>
            <button
                *ngIf="pending && !loading"
                pButton
                type="button"
                label="پیگیری همان عملیات"
                (click)="sendPending()"
            ></button>
            <p role="status" *ngIf="message">{{ message }}</p>
        </div></loan-page-frame
    >`,
})
export class ApplicationDraftComponent implements OnInit, OnDestroy {
    conflict = false;
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    draft: DraftView | null = null;
    notes = '';
    error = '';
    message = '';
    loading = false;
    pending: Parameters<ApplicationDraftClient['mutate']>[1] | null = null;
    private subscriptions = new Subscription();
    private id = '';
    constructor(
        private client: ApplicationDraftClient,
        private route: ActivatedRoute,
    ) {}
    ngOnInit() {
        this.subscriptions.add(
            this.route.paramMap.subscribe((params) => {
                const id = params.get('id') ?? '';
                if (this.pending || this.loading) {
                    this.error = 'ابتدا نتیجه عملیات جاری را پیگیری کنید.';
                    return;
                }
                this.id = id;
                this.draft = null;
                this.load();
            }),
        );
    }
    load() {
        if (this.pending || this.loading) return;
        if (!allowEditLeave(this.edits, () => this.load())) return;
        this.loading = true;
        this.error = '';
        this.message = '';
        this.subscriptions.add(
            this.client.read(this.id).subscribe({
                next: (value) => {
                    this.conflict = false;
                    this.draft = value;
                    this.notes = value.notes;
                    this.loading = false;
                },
                error: () => {
                    this.draft = null;
                    this.loading = false;
                    this.error = 'پیش‌نویس یا اتصال معتبر دسترسی/ذخیره‌سازی در دسترس نیست.';
                },
            }),
        );
    }
    submit(action: 'edit' | 'archive') {
        if (!this.draft || this.draft.archivedAt || this.pending || this.loading || this.conflict) return;
        if (action === 'archive' && !allowEditLeave(this.edits, () => this.submit(action))) return;
        this.pending = {
            action,
            operationId: crypto.randomUUID(),
            body:
                action === 'edit'
                    ? { expectedRevision: this.draft.revision, notes: this.notes }
                    : { expectedRevision: this.draft.revision },
        };
        this.sendPending();
    }
    sendPending() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.message = '';
        this.subscriptions.add(
            this.client.mutate(this.id, this.pending).subscribe({
                next: (value) => {
                    this.edits?.saved();
                    this.draft = value;
                    this.notes = value.notes;
                    this.pending = null;
                    this.loading = false;
                    this.message = 'عملیات ثبت شد؛ سابقه حفظ شده است.';
                },
                error: (e: HttpErrorResponse) => {
                    this.loading = false;
                    if (e.status === 409) {
                        this.conflict = true;
                        this.pending = null;
                        this.error =
                            'نسخه تغییر کرده یا شناسه عملیات متعارض است؛ ورودی محلی حفظ شد. پیش از ادامه، اطلاعات را دوباره بازیابی کنید.';
                    } else if (e.status === 400) {
                        this.pending = null;
                        this.error = 'ورودی معتبر نیست؛ توضیحات را بررسی کنید.';
                    } else
                        this.error =
                            'نتیجه ثبت معلوم نیست؛ همان عملیات را پیگیری کنید. از ثبت عملیات جدید خودداری کنید.';
                },
            }),
        );
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }
}
