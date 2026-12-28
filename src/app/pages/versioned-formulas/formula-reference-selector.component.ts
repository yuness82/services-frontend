import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaClient, FormulaVersion } from './formula.client';
import { readableExpression, unitLabel } from './formula-presentation';
import { historySnapshots, versionKey } from './formula-version-presentation';
@Component({
    selector: 'loan-formula-reference-selector',
    standalone: true,
    imports: [ReferenceUiModule, CommonModule, FormsModule],
    template: ` <section [class.compact-selector]="compact" aria-label="انتخاب مرجع دقیق فرمول">
        <label>
            <span *ngIf="!compact">نسخه دقیق مرجع</span>
            <p-dropdown
                [ngModel]="selectedKeyValue"
                (ngModelChange)="choose($event)"
                [disabled]="disabled || loading"
                [options]="referenceChoices"
                optionLabel="label"
                optionValue="value"
                [filter]="true"
                [autoDisplayFirst]="false"
                placeholder="انتخاب فرمول..."
                emptyFilterMessage="فرمولی یافت نشد"
                appendTo="body"
                [style]="{ width: '100%' }"
            ></p-dropdown>
        </label>
        <p *ngIf="!compact && id">مرجع ثابت انتخاب‌شده: {{ currentLabel }}. با دریافت نسخه تازه تغییر نمی‌کند.</p>
        <details *ngIf="!compact && id">
            <summary>شناسه فنی مرجع ثابت</summary>
            <bdi>{{ id }}</bdi> · {{ revision }}
        </details>
        <p *ngIf="!compact && id && !resolved" role="alert">
            ثبت دقیق نسخه مرجع در فهرست دریافت‌شده نیست؛ آن را بررسی کنید. مرجع جایگزین نشده است.
        </p>
        <button pButton *ngIf="!compact && id" type="button" (click)="inspect()" [disabled]="loading || disabled">بررسی مرجع موجود</button>
        <p *ngIf="!compact" role="status">{{ message }}</p>
        <p *ngIf="!compact">
            انتخاب‌ها فقط نسخه‌های دریافت‌شده‌اند؛ API فهرست حداکثر ۱۰۰ مورد دارد. سازگاری نهایی نوع، واحد و وابستگی در
            سرور بررسی می‌شود؛ حل‌شدن مرجع تصویب بانکی نیست.
        </p>
    </section>`,
    styles: [
        `
            :host {
                display: block;
                min-width: 0;
            }
            section {
                padding: 0.75rem;
                border: 1px solid var(--loan-line);
                border-radius: 0.6rem;
            }
            section.compact-selector {
                margin: 0;
                padding: 0;
                border: none;
            }
            section.compact-selector label {
                margin: 0;
                padding: 0;
                display: block;
                gap: 0;
                line-height: normal;
            }
            label {
                display: block;
            }
            select {
                max-width: 100%;
                width: 100%;
            }
            p {
                line-height: 1.8;
                overflow-wrap: anywhere;
            }
            button {
                margin-block: 0.4rem;
            }
        `,
    ],
})
export class FormulaReferenceSelectorComponent implements OnChanges {
    referenceChoices: { value: string; label: string }[] = [{ value: '', label: 'انتخاب کنید' }];
    selectedKeyValue = '';
    get selectedKey(): string {
        return this.id && this.revision ? `${this.id}@${this.revision}` : '';
    }
    @Input() versions: FormulaVersion[] = [];
    @Input() variables: any[] = [];
    @Input() categories: { id: string; label: string }[] = [];
    @Input() id = '';
    @Input() revision = '';
    @Input() disabled = false;
    @Input() compact = false;
    @Output() reference = new EventEmitter<{ id: string; revision: string }>();
    @Output() resolvedSnapshot = new EventEmitter<FormulaVersion>();
    extra: FormulaVersion[] = [];
    loading = false;
    message = '';
    key = versionKey;
    constructor(private client: FormulaClient) {}
    ngOnChanges() {
        this.rebuildChoices();
    }
    private rebuildChoices() {
        this.referenceChoices = [
            { value: '', label: 'انتخاب کنید' },
            ...this.options.map((v) => ({ value: this.key(v), label: this.label(v) })),
        ];
        const target = this.selectedKey;
        const hasTarget = !!target && this.referenceChoices.some((c) => c.value === target);
        if (!hasTarget) {
            this.selectedKeyValue = '';
            return;
        }
        this.selectedKeyValue = '';
        Promise.resolve().then(() => {
            if (this.selectedKey === target) {
                this.selectedKeyValue = target;
            }
        });
    }
    get options() {
        return [...new Map([...this.versions, ...this.extra].map((v) => [versionKey(v), v])).values()];
    }
    get resolved() {
        return this.options.some((v) => v.id === this.id && v.revision === this.revision);
    }
    get currentLabel() {
        const v = this.options.find((v) => v.id === this.id && v.revision === this.revision);
        return v ? this.label(v) : 'ثبت دقیق مرجع در فهرست دریافت‌شده نیست';
    }
    label(v: FormulaVersion) {
        const purpose = this.categories.find((c) => c.id === v.definition.purpose)?.label ?? 'شرح هدف دریافت نشده';
        const title = v.definition?.title?.trim() ? `${v.definition.title.trim()} (${purpose})` : purpose;
        return `${title} · نسخه ${v.version} · ${readableExpression(v.definition.expression, this.variables, this.options).slice(0, 80)}`;
    }
    choose(key: string) {
        if (this.disabled) return;
        const v = this.options.find((v) => versionKey(v) === key);
        if (v) this.reference.emit({ id: v.id, revision: v.revision });
    }
    inspect() {
        const id = this.id,
            revision = this.revision;
        this.loading = true;
        this.message = '';
        this.client.history(id).subscribe({
            next: (events) => {
                this.loading = false;
                if (this.id !== id || this.revision !== revision) return;
                const v = historySnapshots(events).find((v) => v.id === id && v.revision === revision);
                if (v) {
                    this.extra = [...this.extra, v];
                    this.rebuildChoices();
                    this.resolvedSnapshot.emit(v);
                    this.message = 'ثبت دقیق نسخه از تاریخچه مجاز دریافت شد؛ مرجع تغییر نکرد.';
                } else this.message = 'این snapshot در تاریخچه مجاز دریافت‌شده نیست؛ انتخاب خودکار انجام نشد.';
            },
            error: () => {
                this.loading = false;
                this.message = 'مرجع قابل بررسی نیست؛ مجوز، سرویس یا ثبت دقیق نسخه در دسترس نیست.';
            },
        });
    }
}
