import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { TableModule } from 'primeng/table';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { environment } from 'src/environments/environment';

@Component({ selector: 'aja-loan-settings', standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputNumberModule, TableModule, DynamicTableModule, PersianDatePickerModule],
    templateUrl: './loan-settings.component.html' })
export class LoanSettingsComponent implements OnInit, OnDestroy {
    private destroyed = new Subject<void>();
    canEdit = false;
    loading = false;
    previewing = false;
    message = '';
    error = '';
    previewError = '';
    dates: { number: number; dueDate: string; jalaliDueDate: string }[] = [];
    form = this.fb.group({ maxGuarantees: [2, [Validators.required, Validators.min(1), Validators.max(1000000)]],
        dueDay: [20, [Validators.required, Validators.min(1), Validators.max(31)]],
        cutoffDay: [10, [Validators.required, Validators.min(1), Validators.max(31)]],
        maxTotalLoanAmount: [null as number | null, [Validators.min(1), Validators.max(Number.MAX_SAFE_INTEGER)]], revision: [1] });
    previewForm = this.fb.group({ paymentDate: ['', Validators.required], months: [12, [Validators.required, Validators.min(1), Validators.max(600)]] });
    constructor(private http: HttpClient, private fb: FormBuilder) {
        this.previewForm.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => { this.dates = []; this.previewError = ''; });
    }
    ngOnInit() { this.load(); }
    load() {
        if (this.loading) return;
        this.loading = true; this.error = ''; this.canEdit = false; this.form.disable();
        this.http.get<any>(`${environment.apiUrl}loan-settings`).pipe(takeUntil(this.destroyed), finalize(() => this.loading = false)).subscribe({
            next: data => { this.form.patchValue(data); this.canEdit = data.canEdit === true; if (this.canEdit) this.form.enable(); },
            error: () => this.error = 'دریافت تنظیمات انجام نشد. اتصال و آماده‌بودن پایگاه داده را بررسی کنید.',
        });
    }
    save() {
        if (this.loading || !this.canEdit) return;
        this.form.markAllAsTouched(); this.message = ''; this.error = '';
        if (this.form.invalid) { this.error = 'مقادیر تنظیمات را در محدوده مجاز وارد کنید.'; return; }
        if (this.form.value.dueDay! < this.form.value.cutoffDay!) { this.error = 'روز سررسید نباید قبل از روز مبنای محاسبه باشد.'; return; }
        const body = this.form.getRawValue(); this.loading = true; this.form.disable();
        this.http.put<any>(`${environment.apiUrl}loan-settings`, body).pipe(takeUntil(this.destroyed), finalize(() => {
            this.loading = false; if (this.canEdit) this.form.enable();
        })).subscribe({ next: data => { this.form.patchValue(data); this.dates = []; this.message = 'تنظیمات ذخیره شد.'; },
            error: (e: HttpErrorResponse) => this.error = e.status === 409 ? 'تنظیمات هم‌زمان تغییر کرده است. بازخوانی کنید و دوباره تغییر دهید.'
                : e.status === 403 ? 'اجازه ویرایش تنظیمات را ندارید.' : 'ذخیره تنظیمات انجام نشد.' });
    }
    preview() {
        if (this.previewing) return;
        this.previewForm.markAllAsTouched(); this.dates = []; this.previewError = '';
        if (this.previewForm.invalid) return;
        const body = this.previewForm.getRawValue(); this.previewing = true; this.previewForm.disable({ emitEvent: false });
        this.http.post<any>(`${environment.apiUrl}loan-settings/due-dates`, body).pipe(takeUntil(this.destroyed), finalize(() => {
            this.previewing = false; this.previewForm.enable({ emitEvent: false });
        })).subscribe({ next: data => this.dates = data.installments,
            error: () => this.previewError = 'محاسبه سررسید انجام نشد؛ تاریخ و تنظیمات ذخیره‌شده را بررسی کنید.' });
    }
    ngOnDestroy() { this.destroyed.next(); this.destroyed.complete(); }
}
