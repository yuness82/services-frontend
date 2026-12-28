import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import moment from 'jalali-moment';
import { IActiveDate, NgPersianDatepickerModule } from 'ng-persian-datepicker';
import { jalaliDateOnly } from './persian-presentation';

function toLatinDigits(input: string): string {
    return input
        .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
        .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
}

/** Auto-formats typed Jalali digits (e.g. 14050901 -> 1405/09/01). */
export function formatJalaliTyping(raw: string): string {
    const ascii = toLatinDigits(raw);
    const digits = ascii.replace(/\D/g, '').slice(0, 8);
    if (!digits) return '';
    if (digits.length <= 4) {
        return ascii.endsWith('/') && digits.length === 4 ? `${digits}/` : digits;
    }
    if (digits.length <= 6) {
        const head = `${digits.slice(0, 4)}/${digits.slice(4)}`;
        return ascii.endsWith('/') && digits.length === 6 ? `${head}/` : head;
    }
    return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6, 8)}`;
}

/** Calendar conversion only: API remains an ISO date-only string, with no timezone arithmetic. */
export function jalaliInputToIso(input: string): string | null {
    const normalized = toLatinDigits(input);
    if (!/^\d{4}\/\d{2}\/\d{2}$/.test(normalized)) return null;
    const date = moment(normalized, 'jYYYY/jMM/jDD', true);
    if (!date.isValid() || date.format('jYYYY/jMM/jDD') !== normalized) return null;
    const iso = date.format('YYYY-MM-DD');
    return jalaliDateOnly(iso) === 'تاریخ نامعتبر' ? null : iso;
}

@Component({
    selector: 'loan-jalali-date-input',
    standalone: true,
    imports: [CommonModule, FormsModule, NgPersianDatepickerModule],
    template: ` <label [for]="inputId"
            ><span class="field-label"
                >{{ label }}
                <span class="required-star" aria-hidden="true">*</span></span
            ></label
        >
        <div class="jalali-picker-shell">
            <ng-persian-datepicker
                [dateValue]="pickerControl"
                [dateInitValue]="false"
                [dateFormat]="'YYYY/MM/DD'"
                [timeEnable]="false"
                [uiHideAfterSelectDate]="true"
                [uiHideOnOutsideClick]="true"
                [(uiIsVisible)]="calendarVisible"
                (dateOnSelect)="onCalendarSelect($event)"
            >
                <div class="jalali-input-row">
                    <input
                        #dateInput
                        [id]="inputId"
                        dir="ltr"
                        inputmode="numeric"
                        maxlength="10"
                        placeholder="1405/07/25"
                        [ngModel]="text"
                        (ngModelChange)="change($event)"
                        (focus)="onInputFocus()"
                        [disabled]="disabled"
                        [attr.aria-invalid]="invalid"
                        [attr.aria-describedby]="inputId + '-help'"
                        autocomplete="off"
                    />
                    <button
                        type="button"
                        class="calendar-trigger"
                        (click)="toggleCalendar($event)"
                        [disabled]="disabled"
                        aria-label="انتخاب تاریخ از تقویم"
                        title="انتخاب تاریخ از تقویم"
                    >
                        <i class="pi pi-calendar" aria-hidden="true"></i>
                    </button>
                </div>
            </ng-persian-datepicker>
        </div>
        <small *ngIf="invalid" [id]="inputId + '-help'" role="alert">
            تاریخ شمسی معتبر را به صورت سال/ماه/روز وارد کنید.
        </small>`,
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                gap: 0.45rem;
                max-width: 16rem;
            }
            .field-label {
                display: inline-flex;
                align-items: center;
                gap: 0.25rem;
            }
            .required-star {
                color: #dc2626;
                font-weight: 700;
            }
            .jalali-picker-shell {
                position: relative;
                width: 100%;
                max-width: 16rem;
            }
            .jalali-input-row {
                position: relative;
                display: flex;
                align-items: center;
                width: 100%;
            }
            input {
                width: 100%;
                padding: 0.5rem 2.25rem 0.5rem 0.75rem;
                border: 1px solid var(--surface-border, #cbd5e1);
                border-radius: 6px;
                font-size: 0.92rem;
                background: var(--surface-card, #fff);
                color: var(--text-color, #1e293b);
            }
            .calendar-trigger {
                position: absolute;
                right: 0.4rem;
                top: 50%;
                transform: translateY(-50%);
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 1.75rem;
                height: 1.75rem;
                border: 0;
                border-radius: 4px;
                background: transparent;
                color: var(--text-color-secondary, #64748b);
                cursor: pointer;
                padding: 0;
            }
            .calendar-trigger:hover:not(:disabled) {
                background: var(--surface-hover, #f1f5f9);
                color: var(--primary-color, #2563eb);
            }
            .calendar-trigger:disabled {
                cursor: not-allowed;
                opacity: 0.5;
            }
            small[role='alert'] {
                color: #dc2626;
                font-size: 0.8rem;
            }
        `,
    ],
})
export class JalaliDateInputComponent {
    @Input() inputId = 'jalali-date';
    @Input() label = 'تاریخ';
    @Input() disabled = false;
    @ViewChild('dateInput') dateInput?: ElementRef<HTMLInputElement>;
    readonly pickerControl = new FormControl<string>('');
    calendarVisible = false;
    text = '';
    invalid = false;
    private lastEmitted: string | undefined;

    @Input() set value(value: string) {
        if (value === this.lastEmitted) return;
        const formatted =
            value && jalaliDateOnly(value) !== 'تاریخ نامعتبر'
                ? toLatinDigits(jalaliDateOnly(value))
                : '';
        this.text = formatted;
        this.pickerControl.setValue(formatted, { emitEvent: true });
        this.invalid = false;
    }

    @Output() valueChange = new EventEmitter<string>();

    onInputFocus() {
        if (this.disabled) {
            this.calendarVisible = false;
        }
    }

    toggleCalendar(event: Event) {
        event.stopPropagation();
        if (this.disabled) return;
        this.calendarVisible = !this.calendarVisible;
    }

    onCalendarSelect(active: IActiveDate) {
        if (this.disabled || !active?.shamsi) return;
        this.change(active.shamsi);
        this.calendarVisible = false;
    }

    change(value: string) {
        const formatted = formatJalaliTyping(value ?? '');
        this.text = formatted;
        if (this.dateInput?.nativeElement && this.dateInput.nativeElement.value !== formatted) {
            this.dateInput.nativeElement.value = formatted;
        }
        const iso = jalaliInputToIso(formatted);
        if (iso) {
            this.pickerControl.setValue(formatted, { emitEvent: true });
        }
        this.invalid = !iso;
        this.lastEmitted = iso ?? '';
        this.valueChange.emit(this.lastEmitted);
    }
}
