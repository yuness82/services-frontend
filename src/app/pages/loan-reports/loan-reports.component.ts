import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { environment } from 'src/environments/environment';
import { printReport, spreadsheetXml } from './report-export';

interface InstallmentRow { id: number; personnelNo: number; requestNo: number; loanTypeId: number; installmentNumber: number; dueDate: string; amount: string; principal: string; interest: string; fee: string; insurance: string; isSuspended: boolean; }
interface InstallmentReport { data: InstallmentRow[]; total: number; page: number; limit: number; notice: string; summary: { totalAmount: string; totalPrincipal: string; totalInterest: string; totalFee: string; totalInsurance: string; suspendedAmount: string }; }
@Component({ selector: 'aja-loan-reports', standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputNumberModule, DropdownModule, TableModule, DynamicTableModule, PersianDatePickerModule],
    templateUrl: './loan-reports.component.html' })
export class LoanReportsComponent implements OnDestroy {
    private destroyed = new Subject<void>();
    loading = false;
    error = '';
    report: InstallmentReport | null = null;
    private filters: Record<string, string> = {};
    orders = [{ label: 'صعودی', value: 'ASC' }, { label: 'نزولی', value: 'DESC' }];
    sorts = [{ label: 'سررسید', value: 'dueDate' }, { label: 'شماره پرسنلی', value: 'personnelNo' }, { label: 'مبلغ قسط', value: 'amount' }];
    form = this.fb.group({ personnelNo: [null as number | null, [Validators.min(1), Validators.pattern(/^\d+$/)]],
        loanTypeId: [null as number | null, [Validators.min(1), Validators.pattern(/^\d+$/)]], fromDate: [''],
        toDate: ['', Validators.required], sort: ['dueDate'], order: ['ASC'] });
    constructor(private http: HttpClient, private fb: FormBuilder) {
        this.form.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => { this.report = null; this.error = ''; });
    }
    search() {
        if (this.loading) return;
        this.form.markAllAsTouched(); this.error = ''; this.report = null;
        if (this.form.invalid) return;
        const values = this.form.getRawValue();
        if (values.fromDate && values.toDate && values.fromDate > values.toDate) { this.error = 'پایان بازه نباید قبل از شروع آن باشد.'; return; }
        this.filters = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null && value !== '').map(([key, value]) => [key, String(value)]));
        this.fetch(1);
    }
    fetch(page: number) {
        if (this.loading) return;
        this.loading = true; this.error = ''; this.form.disable({ emitEvent: false });
        const params = new HttpParams({ fromObject: { ...this.filters, page: String(page), limit: '25' } });
        this.http.get<InstallmentReport>(`${environment.apiUrl}loan-reports/installments`, { params })
            .pipe(takeUntil(this.destroyed), finalize(() => { this.loading = false; this.form.enable({ emitEvent: false }); }))
            .subscribe({ next: report => this.report = report,
                error: (error: HttpErrorResponse) => { this.report = null; this.error = error.status === 403 ? 'واحد سازمانی شما برای این گزارش مشخص نیست.' : 'دریافت گزارش انجام نشد؛ مقادیر فیلتر و اتصال را بررسی کنید.'; } });
    }
    amount(value: string) { return String(value ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
    private headers = ['شماره پرسنلی', 'شماره درخواست', 'کد نوع وام', 'شماره قسط', 'سررسید میلادی', 'مبلغ قسط (ریال)', 'اصل', 'سود', 'کارمزد', 'بیمه', 'وضعیت توقف'];
    private rows() { return this.report?.data.map(row => [row.personnelNo, row.requestNo, row.loanTypeId, row.installmentNumber, row.dueDate, row.amount, row.principal, row.interest, row.fee, row.insurance, row.isSuspended ? 'متوقف' : 'بدون توقف'].map(value => String(value ?? ''))) || []; }
    exportExcel() {
        if (!this.report || this.loading) return;
        const context = `صفحه ${this.report.page} - از ${this.filters['fromDate'] || 'ابتدا'} تا ${this.filters['toDate']}`;
        const xml = spreadsheetXml([context], [[this.report.notice], this.headers, ...this.rows()]);
        const url = URL.createObjectURL(new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8' }));
        const link = document.createElement('a'); link.href = url; link.download = `installments-page-${this.report.page}.xml`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    print() {
        if (!this.report || this.loading) return;
        if (!printReport(`گزارش اقساط - صفحه ${this.report.page}`, `${this.report.notice} از ${this.filters['fromDate'] || 'ابتدا'} تا ${this.filters['toDate']}`, this.headers, this.rows()))
            this.error = 'برای چاپ، اجازه بازشدن پنجره گزارش را در مرورگر بدهید.';
    }
    ngOnDestroy() { this.destroyed.next(); this.destroyed.complete(); }
}
