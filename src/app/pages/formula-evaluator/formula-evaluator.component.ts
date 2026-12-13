import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { Subject, finalize, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environment';

@Component({ selector: 'aja-formula-evaluator', standalone: true,
    imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputNumberModule, InputTextareaModule],
    template: `<div class="card" dir="rtl"><h2>آزمودن فرمول ثبت‌شده</h2>
      <p>نتیجهٔ فرمول ذخیره‌شده را با مقادیر آزمایشی بررسی کنید. این عملیات پرداخت یا برنامه اقساط ایجاد نمی‌کند.</p>
      <form [formGroup]="form" (ngSubmit)="calculate()" class="grid">
        <div class="col-12 md:col-6"><label for="formula-id">شناسه فرمول</label><p-inputNumber inputId="formula-id" formControlName="formulaId" [min]="1" [useGrouping]="false"></p-inputNumber></div>
        <div class="col-12 md:col-6"><label for="request-id">شناسه درخواست وام (اختیاری، از واحد خودتان)</label><p-inputNumber inputId="request-id" formControlName="requestedLoanId" [min]="1" [useGrouping]="false"></p-inputNumber></div>
        <div class="col-12"><label for="context">مقادیر متغیرها به قالب JSON؛ نام هر متغیر باید با توکن ثبت‌شده یکسان باشد</label>
          <textarea pInputTextarea id="context" formControlName="context" rows="7" dir="ltr" class="w-full" placeholder='{"Amount": 1000000}'></textarea></div>
        <div class="col-12"><button pButton type="submit" label="محاسبه فرمول" [loading]="loading" [disabled]="loading"></button></div>
      </form>
      <p *ngIf="error" role="alert" class="text-red-600">{{error}}</p>
      <div *ngIf="result" class="surface-100 border-round p-3" aria-live="polite"><h3>نتیجه: {{result.result}}</h3>
        <p dir="ltr">{{result.formulaText}}</p><p>شماره سابقه محاسبه: {{result.evaluationId}}</p>
        <p>مقادیر ورودی و نتیجه در سابقه محاسبات واحد شما ثبت شدند.</p></div>
    </div>` })
export class FormulaEvaluatorComponent implements OnDestroy {
    private destroyed = new Subject<void>();
    loading = false; error = ''; result: { result: number | boolean; formulaText: string; evaluationId: number } | null = null;
    form = this.fb.group({ formulaId: [null as number | null, [Validators.required, Validators.min(1)]],
        requestedLoanId: [null as number | null, Validators.min(1)], context: ['{}', [Validators.required, Validators.maxLength(20000)]] });
    constructor(private fb: FormBuilder, private http: HttpClient) {
        this.form.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => { this.result = null; this.error = ''; });
    }
    calculate() {
        if (this.loading) return;
        this.form.markAllAsTouched(); this.error = ''; this.result = null;
        if (this.form.invalid) return;
        const raw = this.form.getRawValue(); let variables: any;
        try {
            variables = JSON.parse(raw.context!);
            if (!variables || typeof variables !== 'object' || Array.isArray(variables) || Object.values(variables).some(value => typeof value !== 'boolean' && (typeof value !== 'number' || !Number.isFinite(value)))) throw new Error();
        } catch { this.error = 'JSON باید یک شیء با مقادیر عددی یا درست/نادرست باشد.'; return; }
        this.loading = true; this.form.disable({ emitEvent: false });
        this.http.post<any>(`${environment.apiUrl}calculating-formula/calculate`, { formulaId: raw.formulaId, requestedLoanId: raw.requestedLoanId, variables })
            .pipe(takeUntil(this.destroyed), finalize(() => { this.loading = false; this.form.enable({ emitEvent: false }); }))
            .subscribe({ next: result => this.result = result,
                error: error => this.error = typeof error.error?.message === 'string' ? error.error.message : 'محاسبه انجام نشد؛ فرمول، متغیرها و دسترسی درخواست را بررسی کنید.' });
    }
    ngOnDestroy() { this.destroyed.next(); this.destroyed.complete(); }
}
