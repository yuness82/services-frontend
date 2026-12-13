import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaClient, FormulaVersion } from './formula.client';
import { FormulaReferenceSelectorComponent } from './formula-reference-selector.component';
@Component({
    selector: 'loan-policy-formula-picker',
    standalone: true,
    imports: [ReferenceUiModule, CommonModule, FormsModule, FormulaReferenceSelectorComponent],
    template: ` <fieldset>
        <legend>مرجع نسخه‌دار فرمول</legend>
        <button pButton type="button" (click)="load()">دریافت نسخه‌های سازگار</button
        ><loan-formula-reference-selector
            [versions]="versions"
            [categories]="categories"
            [id]="id"
            [revision]="revision"
            (reference)="id = $event.id; revision = $event.revision"
        /><button pButton type="button" (click)="select()" [disabled]="!id || !revision">ثبت مرجع ثابت</button>
        <p role="status">{{ message }}</p>
        <p>
            فهرست فقط بر اساس هدف و نوع ده‌دهی موجود فیلتر می‌شود؛ سازگاری واحد، اعتبار زمانی و تأیید بانکی هنوز باید
            بررسی شوند.
        </p>
    </fieldset>`,
})
export class PolicyFormulaPickerComponent {
    @Input() field = '';
    @Output() reference = new EventEmitter<string>();
    versions: FormulaVersion[] = [];
    id = '';
    revision = '';
    message = '';
    categories: { id: string; label: string }[] = [];
    constructor(private client: FormulaClient) {}
    load() {
        this.client.catalog().subscribe({
            next: (r) => (this.categories = r.categories ?? []),
            error: () => (this.message = 'شرح هدف‌ها از سرویس قابل دریافت نیست؛ مجوز و واحدها باید بررسی شوند.'),
        });
        const mapping: Record<string, string> = {
            amountFormula: 'total-loan',
            capacityFormula: 'repayment-capacity',
            insuranceFormula: 'total-insurance',
            interestFormula: 'total-interest',
            feeFormula: 'total-fee',
            durationFormula: 'repayment-duration',
        };
        this.client.list().subscribe({
            next: (r) => {
                this.versions = r.items.filter(
                    (v) => v.definition.purpose === mapping[this.field] && v.definition.result.type === 'decimal',
                );
                this.message = this.versions.length ? 'نسخه‌ها دریافت شدند.' : 'نسخه سازگاری یافت نشد.';
            },
            error: () => {
                this.versions = [];
                this.message = 'مجوز یا سرویس فرمول قابل تأیید نیست.';
            },
        });
    }
    select() {
        const v = this.versions.find((v) => v.id === this.id && v.revision === this.revision);
        if (v) this.reference.emit(JSON.stringify({ id: v.id, revision: v.revision }));
    }
}
