import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { BehaviorSubject, map, pairwise, startWith } from 'rxjs';

import { ApplicantFinderSearchModalComponent } from './applicant-finder-search-modal/applicant-finder-search-modal.component';

@Component({
    selector: 'aja-applicant-finder',
    templateUrl: './applicant-finder.component.html',
    styleUrls: ['./applicant-finder.component.scss'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => ApplicantFinderComponent),
            multi: true,
        },
    ],
})
export class ApplicantFinderComponent implements OnInit {
    form: FormGroup;
    @Output() onUserSelect = new EventEmitter<any>();
    @Input() disabled: boolean = false;
    // @Input() hasProperty: boolean = false;
    // @Input() isEmployment: boolean = true;
    @Input() componentTitle: string = 'جستجوی پیشرفته متقاضیان';


    constructor(private fb: FormBuilder, public dialogServiceprime: DialogService) {
        this.form = this.fb.group({
            control: null,
            personalListTitle: null,
        });
    }
    get formControl() {
        return this.form.controls;
    }

    ngOnInit(): void {
        this.onUserSelect.subscribe(async (personalList) => {
            if (!personalList) {
                return this.form.patchValue({
                    control: null,
                    personalListTitle: null,
                });
            }
            this.form.patchValue({
                control: personalList.map((person) => person.id),
                personalListTitle: personalList.map((person) => `${person.person.firstName}${person.person.lastName}`).join(' - '),
            });
        });
    }

    onClickOpenSearchModal = () => {
        this.dialogServiceprime
            .open(ApplicantFinderSearchModalComponent, {
                header: this.componentTitle,
                width: '80%',
                maximizable: true,
                contentStyle: { 'padding-bottom': '3rem', 'overflow-y': 'auto' },
                data: {
                    // isEmployment: this.isEmployment,
                    parentFormData: this.form,
                    onUserSelect: this.onUserSelect,
                    // hasProperty: this.hasProperty,
                },
            })
            .onClose.subscribe((data) => {
                if (data)
                    this.form.patchValue({
                        control: data.map((person) => person.person.id),
                        personalListTitle: data.map((person) => person.person.firstName + ' ' + person.person.lastName),
                    });
            });
    };

    clear() {
        this.form.patchValue({
            control: null,
            personalListTitle: null,
        });
        this.onUserSelect.emit(null);
    }

    writeValue(obj: any): void {
        if (obj) {
            this.form.patchValue({
                ...obj,
            });
        } else {
            this.form.reset();
        }
    }

    registerOnChange(fn: any): void {
        this.form.valueChanges
            .pipe(map(() => (!this.form.invalid ? this.form.getRawValue().control : null)))
            .subscribe(fn);
    }
    registerOnTouched(fn: any): void {
        this.form.statusChanges.subscribe(fn);
    }
    setDisabledState?(isDisabled: boolean): void {
        isDisabled ? this.form.disable() : this.form.enable();
        this.disabled = isDisabled;
    }
    // form: FormGroup;
    // loading: boolean = false;

    // @Output() onPersonalSelect: EventEmitter<any> = new EventEmitter<any>();
    // // @Input() personalType: PersonalTypeEnum = PersonalTypeEnum.Duty
    // @Input() disabled: boolean = false;
    // @Input() value: BehaviorSubject<number> = null;
    // @Input() componentTitle: string = 'جستجوی پیشرفته متقاضیان22';

    // constructor(public dialogService: DialogService, private fb: FormBuilder) {
    //     this.form = this.fb.group({
    //         personalName: null,
    //         nationalNo: null,
    //         id: null,
    //     });
    //     this.onPersonalSelect.subscribe((personal) => //{
    //         // if (personal)
    //         //     this.form.patchValue({
    //         //         personalName:
    //         //             `${personal.person.firstName}${personal.person.lastName}` +
    //         //             ` \n نام پدر: ${personal.person.fatherName} ` +
    //         //             ` \n کدملی: ${personal.person.nationalNo} \n`,
    //         //         nationalNo: personal.person.nationalNo,
    //         //         id: personal.id,
    //         //     });
    //         // else this.form.reset();
    //     // }
    //     console.log(personal)
        
    // );
    // }

    // get formControl() {
    //     return this.form.controls;
    // }

    // ngAfterViewInit(): void {
    //     this.value?.pipe(startWith(null), pairwise()).subscribe((v) => {
    //         const [prev, curr] = v;
    //         if (!curr) return this.form.reset();
    //         if (curr !== prev) {
    //             if (curr) console.log(curr);
    //             else this.form.reset();
    //         }
    //     });
    // }

    // onClickOpenSearchPersonalModal() {
    //     this.dialogService.open(ApplicantFinderSearchModalComponent, {
    //         header: this.componentTitle,
    //         width: '70%',
    //         maximizable: true,
    //         contentStyle: { 'padding-bottom': '6rem' },
    //         data: {
    //             onPersonalSelect: this.onPersonalSelect,
    //         },
    //     });
    // }
    // onClickClearPersonal() {
    //     this.form.reset();
    //     this.onPersonalSelect.emit(null);
    // }

    // async writeValue(data: number | null) {
    //     if (data) {
    //         console.log(data);
    //     } else {
    //         this.form.reset();
    //     }
    // }
    // registerOnChange(fn: any): void {
    //     this.form.valueChanges.pipe(map(() => (!this.form.invalid ? this.form.getRawValue().id : null))).subscribe(fn);
    // }
    // registerOnTouched(fn: any): void {
    //     this.form.statusChanges.subscribe(fn);
    // }
    // setDisabledState?(isDisabled: boolean): void {
    //     this.disabled = isDisabled;
    // }
}
