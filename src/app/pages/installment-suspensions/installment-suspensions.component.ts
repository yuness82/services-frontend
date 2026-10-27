import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { TableModule } from 'primeng/table';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { environment } from 'src/environments/environment';
import { parsePersonnelList } from './personnel-list';
@Component({ selector: 'aja-installment-suspensions', standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputNumberModule, InputTextareaModule, TableModule, DynamicTableModule, PersianDatePickerModule],
    templateUrl: './installment-suspensions.component.html' })
export class InstallmentSuspensionsComponent implements OnInit, OnDestroy {
    private destroyed = new Subject<void>();
    private disposed = false;
    loading = false; saving = false; error = ''; message = ''; page = 1; total = 0; rows: any[] = [];
    pendingRevoke: number | null = null;
    form = this.fb.group({ personnelList: ['', Validators.required], loanTypeId: [null as number | null, Validators.min(1)],
        fromDate: ['', Validators.required], toDate: ['', Validators.required], reason: ['', [Validators.required, Validators.maxLength(1000)]] });
    constructor(private fb: FormBuilder, private http: HttpClient) {}
    ngOnInit() { this.load(1); }
    load(page: number) {
        if (this.loading) return;
        this.loading = true;
        this.http.get<any>(`${environment.apiUrl}installment-suspensions`, { params: { page, limit: 25 } })
            .pipe(takeUntil(this.destroyed), finalize(() => this.loading = false))
            .subscribe({ next: data => { this.rows = data.data; this.total = data.total; this.page = data.page; },
                error: () => this.error = 'دریافت سوابق توقف انجام نشد.' });
    }
    async importCsv(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0]; input.value = '';
        if (!file || this.saving) return;
        if (file.size > 65536 || !/\.(csv|txt)$/i.test(file.name)) { this.error = 'فایل تک‌ستونی CSV یا متنی با حجم حداکثر ۶۴ کیلوبایت انتخاب کنید.'; return; }
        try {
            const people = parsePersonnelList(await file.text());
            if (!this.disposed && !this.saving) { this.form.controls.personnelList.setValue(people.join('\n')); this.error = ''; }
        } catch (error) { if (!this.disposed) this.error = error instanceof Error ? error.message : 'خواندن فایل انجام نشد.'; }
    }
    save() {
        if (this.saving || this.loading) return;
        this.form.markAllAsTouched(); this.error = ''; this.message = '';
        if (this.form.invalid) return;
        const data = this.form.getRawValue();
        if (data.fromDate! > data.toDate!) { this.error = 'پایان توقف نباید قبل از شروع باشد.'; return; }
        let personnelNos: number[];
        try { personnelNos = parsePersonnelList(data.personnelList!); } catch (error) { this.error = (error as Error).message; return; }
        if (!data.reason?.trim()) { this.error = 'دلیل توقف را وارد کنید.'; return; }
        this.saving = true; this.form.disable({ emitEvent: false });
        this.http.post<any>(`${environment.apiUrl}installment-suspensions`, { personnelNos, loanTypeId: data.loanTypeId,
            fromDate: data.fromDate, toDate: data.toDate, reason: data.reason.trim() })
            .pipe(takeUntil(this.destroyed), finalize(() => { this.saving = false; this.form.enable({ emitEvent: false }); }))
            .subscribe({ next: result => { this.message = `توقف برای ${result.total} کارمند ثبت یا قبلاً ثبت شده است.`; this.load(1); },
                error: (e: HttpErrorResponse) => this.error = e.status === 400 ? 'بازه، نوع وام و داشتن پرونده کارکنان در واحد خود را بررسی کنید.' : 'ثبت توقف انجام نشد.' });
    }
    revoke(id: number) {
        if (this.saving || this.loading || this.pendingRevoke !== id) return;
        this.saving = true; this.error = '';
        this.http.post(`${environment.apiUrl}installment-suspensions/${id}/revoke`, {}).pipe(takeUntil(this.destroyed), finalize(() => this.saving = false))
            .subscribe({ next: () => { this.pendingRevoke = null; this.message = 'توقف لغو شد و سابقه آن حفظ شد.'; this.load(this.page); }, error: () => this.error = 'لغو توقف انجام نشد.' });
    }
    ngOnDestroy() { this.disposed = true; this.destroyed.next(); this.destroyed.complete(); }
}
