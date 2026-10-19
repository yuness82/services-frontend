import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import moment from 'jalali-moment';
import { jalaliDateOnly } from './persian-presentation';

/** Calendar conversion only: API remains an ISO date-only string, with no timezone arithmetic. */
export function jalaliInputToIso(input: string): string | null {
    const normalized = input
        .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
        .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
    if (!/^\d{4}\/\d{2}\/\d{2}$/.test(normalized)) return null;
    const date = moment(normalized, 'jYYYY/jMM/jDD', true);
    if (!date.isValid() || date.format('jYYYY/jMM/jDD') !== normalized) return null;
    const iso = date.format('YYYY-MM-DD');
    return jalaliDateOnly(iso) === 'تاریخ نامعتبر' ? null : iso;
}
@Component({
    selector: 'loan-jalali-date-input',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: ` <label [for]="inputId">{{ label }} <span aria-hidden="true">*</span></label>
        <input
            [id]="inputId"
            dir="ltr"
            inputmode="numeric"
            placeholder="۱۴۰۵/۰۷/۲۵"
            [ngModel]="text"
            (ngModelChange)="change($event)"
            [disabled]="disabled"
            [attr.aria-invalid]="invalid"
            [attr.aria-describedby]="inputId + '-help'"
            autocomplete="off"
        />
        <small [id]="inputId + '-help'" [attr.role]="invalid ? 'alert' : null">{{
            invalid
                ? 'تاریخ شمسی معتبر را به صورت سال/ماه/روز وارد کنید.'
                : 'تاریخ شمسی؛ ارسال به سرور به صورت تاریخ میلادی، بدون ساعت.'
        }}</small>`,
})
export class JalaliDateInputComponent {
    @Input() inputId = 'jalali-date';
    @Input() label = 'تاریخ';
    @Input() disabled = false;
    text = '';
    invalid = false;
    private lastEmitted: string | undefined;
    @Input() set value(value: string) {
        if (value === this.lastEmitted) return;
        this.text = value && jalaliDateOnly(value) !== 'تاریخ نامعتبر' ? jalaliDateOnly(value) : '';
        this.invalid = false;
    }
    @Output() valueChange = new EventEmitter<string>();
    change(value: string) {
        this.text = value;
        const iso = jalaliInputToIso(value);
        this.invalid = !iso;
        this.lastEmitted = iso ?? '';
        this.valueChange.emit(this.lastEmitted);
    }
}
