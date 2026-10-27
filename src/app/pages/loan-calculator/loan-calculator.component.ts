import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, finalize, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { environment } from 'src/environments/environment';

interface CalculationResult {
    principal: number;
    annualRate: number;
    months: number;
    method: 'FLAT' | 'ANNUITY';
    currency: 'IRR';
    estimateOnly: true;
    totalDebt: number;
    totalInterest: number;
    firstInstallment: number;
    regularInstallment: number;
    installments: { number: number; amount: number }[];
}

@Component({
    selector: 'aja-loan-calculator',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputNumberModule, DropdownModule, TableModule, DynamicTableModule],
    templateUrl: './loan-calculator.component.html',
})
export class LoanCalculatorComponent implements OnDestroy {
    private readonly destroyed = new Subject<void>();
    result: CalculationResult | null = null;
    error = '';
    loading = false;
    methods = [
        { label: 'سود ساده بر اصل وام', value: 'FLAT' },
        { label: 'اقساط مساوی با مانده کاهشی', value: 'ANNUITY' },
    ];
    form = this.fb.group({
        principal: [null as number | null, [Validators.required, Validators.min(1), Validators.max(1e12), Validators.pattern(/^\d+$/)]],
        annualRate: [null as number | null, [Validators.required, Validators.min(0), Validators.max(100), Validators.pattern(/^\d+(\.\d{1,4})?$/)]],
        months: [null as number | null, [Validators.required, Validators.min(1), Validators.max(600), Validators.pattern(/^\d+$/)]],
        method: [null as string | null, Validators.required],
    });

    constructor(private fb: FormBuilder, private http: HttpClient) {
        this.form.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => {
            this.result = null;
            this.error = '';
        });
    }

    calculate(): void {
        if (this.loading) return;
        this.form.markAllAsTouched();
        this.result = null;
        this.error = '';
        if (this.form.invalid) return;
        const input = this.form.getRawValue();
        this.loading = true;
        this.form.disable({ emitEvent: false });
        this.http.post<CalculationResult>(`${environment.apiUrl}loan-calculator/calculate`, input)
            .pipe(takeUntil(this.destroyed), finalize(() => {
                this.loading = false;
                this.form.enable({ emitEvent: false });
            }))
            .subscribe({
                next: (result) => {
                    if (!this.isValidResult(result, input)) {
                        this.error = 'پاسخ محاسبه معتبر نیست؛ دوباره تلاش کنید.';
                        return;
                    }
                    this.result = result;
                },
                error: (error: HttpErrorResponse) => {
                    this.error = error.status === 401 ? 'نشست شما منقضی شده است؛ دوباره وارد شوید.'
                        : error.status === 0 ? 'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.'
                        : error.status === 400 ? 'مقادیر ورودی معتبر نیست یا مبلغ برای تعداد اقساط کافی نیست.'
                        : 'محاسبه انجام نشد. لطفاً دوباره تلاش کنید.';
                },
            });
    }

    private isValidResult(result: CalculationResult, input: typeof this.form.value): boolean {
        if (!result || result.currency !== 'IRR' || result.estimateOnly !== true ||
            result.principal !== input.principal || result.annualRate !== input.annualRate ||
            result.months !== input.months || result.method !== input.method ||
            ![result.totalDebt, result.totalInterest, result.firstInstallment, result.regularInstallment]
                .every(value => Number.isSafeInteger(value) && value >= 0) ||
            result.totalDebt !== result.principal + result.totalInterest ||
            !Array.isArray(result.installments) || result.installments.length !== result.months) return false;
        return result.installments.every((row, index) => row.number === index + 1 &&
            Number.isSafeInteger(row.amount) && row.amount > 0 &&
            row.amount === (index === 0 ? result.firstInstallment : result.regularInstallment)) &&
            result.installments.reduce((sum, row) => sum + row.amount, 0) === result.totalDebt;
    }

    ngOnDestroy(): void {
        this.destroyed.next();
        this.destroyed.complete();
    }
}
