import { AfterViewInit, Component, EventEmitter, Input, OnInit, OnDestroy, OnChanges, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { IFormStructure } from './form.type';
import { PersonalTypeEnum } from '@/@enums/PersonalType.enum';

@Component({
    selector: 'aja-dynamic-filter',
    templateUrl: './dynamic-filter.component.html',
    styleUrls: ['dynamic-filter.style.scss'],
})
export class DynamicFilterComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
    private static nextId = 0;
    readonly inputPrefix = `aja-filter-${++DynamicFilterComponent.nextId}-`;
    private subscriptions = new Subscription();
    @Input() disabled = false;
    @Input() formOptions: IFormStructure[] = [];
    @Input() submitAfterReset: boolean = true;
    @Input() isNeedToFill: boolean = true;
    @Output() onFilterForm = new EventEmitter<Record<string, any>>();
    @Output() onFormValueChange = new EventEmitter<Record<string, any>>();
    @Output() onFormReset = new EventEmitter<Record<string, any>>();
    @Input() onChangeFilterValue: BehaviorSubject<{
        [key: string]: null | string | number | boolean;
    }>;
    @Input() loading$: BehaviorSubject<boolean>;

    @Input() pageTitle: string = '';
    @Input() toggleable: boolean = true;
    loading: boolean = false;
    personalType = PersonalTypeEnum.Duty;
    form: FormGroup;

    formValues: Subject<any> = new Subject();

    constructor(private fb: FormBuilder) {}

    ngOnInit(): void {
        if (this.loading$)
            this.subscriptions.add(
                this.loading$.subscribe((res) => {
                    this.loading = res;
                }),
            );
        let formGroup: { [key: string]: any } = {};
        this.formOptions.forEach((control) => {
            var validations = null;
            if (control?.validations) {
                validations = control?.validations.map((item) => item.validation);
            }
            formGroup[control.name] = [control.defaultValue ?? null, validations];
        });
        this.form = this.fb.group(formGroup);
        this.subscriptions.add(
            this.form.valueChanges.subscribe((res) => {
                this.onFormValueChange.emit(res);
            }),
        );
        if (this.onChangeFilterValue)
            this.subscriptions.add(
                this.onChangeFilterValue.subscribe((v) => {
                    if (v) this.form.patchValue(v);
                }),
            );
        this.ngOnChanges();
    }
    ngOnChanges() {
        if (!this.form) return;
        if (this.disabled) this.form.disable({ emitEvent: false });
        else this.form.enable({ emitEvent: false });
        this.formOptions
            .filter((item) => item.disabled)
            .forEach((item) => this.form.get(item.name)?.disable({ emitEvent: false }));
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }
    get formControl() {
        return this.form.controls;
    }
    ngAfterViewInit(): void {
        /* setTimeout(() => {
      this.form.patchValue(this.formOptions.reduce((prev, curr) => Object.assign(prev, { [curr.name]: curr?.defaultValue ?? null }), {}))
    }, 2000) */
    }

    onClickReset() {
        if (this.disabled || this.loading) return;
        this.form.reset();
        this.onFormReset.emit(this.form.value);
    }
    onSubmitForm() {
        if (this.disabled || this.loading || this.form.invalid) return;
        this.onFilterForm.emit(this.form.value);
    }
    isFormEmpty() {
        const { type, ...formValues } = this.form.value;
        return (
            Object.values(formValues)
                .map((v) => (v ?? '').toString())
                .join('') === ''
        );
    }
    isFormDirty() {
        const { type, ...formValues } = this.form.value;
        if (
            Object.values(formValues)
                .map((v) => ((!!v && v !== null) ?? '').toString())
                .join('') &&
            this.form.dirty
        ) {
            return true;
        } else return false;
    }
}
