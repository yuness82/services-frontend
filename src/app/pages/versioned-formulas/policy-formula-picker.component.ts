import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { FormulaClient, FormulaVersion } from './formula.client';
import { FormulaReferenceSelectorComponent } from './formula-reference-selector.component';
import { historySnapshots } from './formula-version-presentation';
@Component({
    selector: 'loan-policy-formula-picker',
    standalone: true,
    imports: [ReferenceUiModule, CommonModule, FormsModule, FormulaReferenceSelectorComponent],
    template: `<loan-formula-reference-selector
        [versions]="versions"
        [variables]="variables"
        [categories]="categories"
        [id]="id"
        [revision]="revision"
        [disabled]="disabled"
        [compact]="true"
        (reference)="id = $event.id; revision = $event.revision; select()"
    />
    <p *ngIf="message && !versions.length" role="status" class="workspace-hint" style="margin: 0.25rem 0 0; font-size: 0.78rem">{{ message }}</p>`,
})
export class PolicyFormulaPickerComponent implements OnInit, OnChanges {
    @Input() field = '';
    @Input() purpose = '';
    @Input() id = '';
    @Input() revision = '';
    @Input() disabled = false;
    @Output() reference = new EventEmitter<string>();
    versions: FormulaVersion[] = [];
    variables: any[] = [];
    message = '';
    categories: { id: string; label: string }[] = [];
    constructor(private client: FormulaClient) {}
    ngOnInit() {
        this.load();
    }
    ngOnChanges(changes: SimpleChanges) {
        if ((changes['field'] && !changes['field'].firstChange) || (changes['purpose'] && !changes['purpose'].firstChange)) {
            this.load();
            return;
        }
        if (
            ((changes['id'] && !changes['id'].firstChange) || (changes['revision'] && !changes['revision'].firstChange)) &&
            this.id &&
            !this.versions.some((v) => v.id === this.id && v.revision === this.revision)
        ) {
            this.resolveMissing(this.versions);
        }
    }
    load() {
        this.client.catalog().subscribe({
            next: (r) => {
                this.categories = r.categories ?? [];
                this.variables = r.variables ?? [];
            },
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
        const targetPurpose = this.purpose || mapping[this.field];
        this.client.list().subscribe({
            next: (r) => {
                const filtered = r.items.filter(
                    (v) => v.definition.purpose === targetPurpose && v.definition.result.type === 'decimal',
                );
                if (this.id && !filtered.some((v) => v.id === this.id && v.revision === this.revision)) {
                    this.resolveMissing(filtered);
                    return;
                }
                this.versions = filtered;
                this.message = this.versions.length ? 'نسخه‌ها دریافت شدند.' : 'نسخه سازگاری یافت نشد.';
            },
            error: () => {
                this.versions = [];
                this.message = 'مجوز یا سرویس فرمول قابل تأیید نیست.';
            },
        });
    }
    private resolveMissing(base: FormulaVersion[]) {
        const id = this.id;
        const revision = this.revision;
        if (!id) {
            this.versions = base;
            return;
        }
        this.client.read(id).subscribe({
            next: (found) => {
                if (found && (!revision || found.revision === revision)) {
                    this.versions = [found, ...base.filter((v) => !(v.id === found.id && v.revision === found.revision))];
                    this.message = this.versions.length ? 'نسخه‌ها دریافت شدند.' : 'نسخه سازگاری یافت نشد.';
                    return;
                }
                this.client.history(id).subscribe({
                    next: (events) => {
                        const exact = historySnapshots(events).find((v) => v.id === id && (!revision || v.revision === revision));
                        const picked = exact ?? found;
                        this.versions = picked
                            ? [picked, ...base.filter((v) => !(v.id === picked.id && v.revision === picked.revision))]
                            : base;
                        this.message = this.versions.length ? 'نسخه‌ها دریافت شدند.' : 'نسخه سازگاری یافت نشد.';
                    },
                    error: () => {
                        this.versions = found
                            ? [found, ...base.filter((v) => !(v.id === found.id && v.revision === found.revision))]
                            : base;
                        this.message = this.versions.length ? 'نسخه‌ها دریافت شدند.' : 'نسخه سازگاری یافت نشد.';
                    },
                });
            },
            error: () => {
                this.versions = base;
                this.message = this.versions.length ? 'نسخه‌ها دریافت شدند.' : 'نسخه سازگاری یافت نشد.';
            },
        });
    }
    select() {
        const v = this.versions.find((v) => v.id === this.id && v.revision === this.revision);
        if (v) this.reference.emit(JSON.stringify({ id: v.id, revision: v.revision }));
    }
}
