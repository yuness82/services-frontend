import { AfterViewInit, Component, EventEmitter, Input, OnInit, OnDestroy, OnChanges, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { EmptyResultModalService } from '@/@services/empty-result-modal.service';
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
    private loadingSubscription?: Subscription;
    private patchSubscription?: Subscription;
    private loadingSource?: BehaviorSubject<boolean>;
    private patchSource?: BehaviorSubject<Record<string, null | string | number | boolean>>;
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

    constructor(
        private fb: FormBuilder,
        private emptyResultModal: EmptyResultModalService,
    ) {}

    ngOnInit(): void {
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
        this.ngOnChanges();
    }
    ngOnChanges() {
        if (!this.form) return;
        const names = new Set(this.formOptions.map(item => item.name));
        Object.keys(this.form.controls).filter(name => !names.has(name)).forEach(name => this.form.removeControl(name,{emitEvent:false}));
        this.formOptions.forEach(item => {
            if (!this.form.contains(item.name) && !this.form.get(item.name)) this.form.addControl(item.name,this.fb.control(item.defaultValue ?? null),{emitEvent:false});
            this.form.get(item.name)?.setValidators(item.validations?.map(v=>v.validation) ?? []);
            this.form.get(item.name)?.updateValueAndValidity({emitEvent:false});
        });
        if(this.loadingSource !== this.loading$) {
            this.loadingSubscription?.unsubscribe();this.loadingSource=this.loading$;
            this.loading=false;
            this.loadingSubscription=this.loading$?.subscribe(value=>{this.loading=value;this.syncDisabled();});
        }
        if(this.patchSource !== this.onChangeFilterValue) {
            this.patchSubscription?.unsubscribe();this.patchSource=this.onChangeFilterValue;
            this.patchSubscription=this.onChangeFilterValue?.subscribe(value=>{if(value)this.form.patchValue(value);});
        }
        this.syncDisabled();
    }
    private syncDisabled() {
        this.formOptions.forEach(item=>{
            const control=this.form.get(item.name);
            if(this.disabled || this.loading || item.disabled)control?.disable({emitEvent:false});
            else control?.enable({emitEvent:false});
        });
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
        this.loadingSubscription?.unsubscribe();this.patchSubscription?.unsubscribe();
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
        this.emptyResultModal.clearPendingFilter();
        this.form.reset(Object.fromEntries(this.formOptions.map(item => [item.name, item.defaultValue ?? null])));
        this.syncDisabled();
        this.onFormReset.emit(this.form.value);
    }
    onSubmitForm() {
        if (this.disabled || this.loading) return;
        this.form.markAllAsTouched();
        if (this.form.invalid) return;
        this.emptyResultModal.markFilterSubmitted();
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
