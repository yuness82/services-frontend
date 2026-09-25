import { AfterViewInit, Component, EventEmitter, Input, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DialogService } from 'primeng/dynamicdialog';
import { BehaviorSubject, debounceTime, map, pairwise, startWith } from 'rxjs';

import { PersonalFinderSearchModalComponent } from './personal-finder-search-modal/personal-finder-search-modal.component';
import { PersonalTypeEnum } from '@/@enums/PersonalType.enum';
import { PersonalInterface } from '@/@interfaces/PersonalInterface.interface';
import { PersonalService } from '@/@services/personal/personal.service';
import { PersonalFinderService } from '@/@services/oauth';
import { VolunteerInfoService } from '@/@services/volunteer-manager/volunteer-info.service';


@Component({
  selector: 'aja-personal-finder',
  templateUrl: './personal-finder.component.html',
  styleUrls: ['./personal-finder.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PersonalFinderComponent),
      multi: true,
    },
  ],
})
export class PersonalFinderComponent implements ControlValueAccessor, AfterViewInit {
  form: FormGroup;
  loading: boolean = false;

  @Output() onPersonalSelect: EventEmitter<any> = new EventEmitter<any>();
  @Input() personalType: PersonalTypeEnum = PersonalTypeEnum.Duty
  @Input() disabled: boolean = false;
  @Input() value: BehaviorSubject<number> = null
  @Input() componentTitle: string="جستجوی پیشرفته متقاضیان"

  constructor(
    public dialogService: DialogService,
    private fb: FormBuilder,
    private volunteerInfoService: VolunteerInfoService,
    private personalService: PersonalFinderService
  ) {
  
    
    this.form = this.fb.group({
      personalName: null,
      nationalNo: null,
      id: null,
    });
    this.onPersonalSelect.subscribe(personal => {    
      if (personal)
        
        if(this.personalType===PersonalTypeEnum.Duty){
          this.form.patchValue({
            personalName: `${personal.fullName}` + ` \n نام پدر: ${personal.fatherName} ` +
              ` \n کدملی: ${personal.nationalNo} \n`,
              nationalNo: personal.nationalNo,
              id:personal.id
          })
        }
        else{
          this.form.patchValue({
            personalName: `${personal.firstName}` + 
              ` \n نام کابری : ${personal.nationalNo} `,
              nationalNo: personal.nationalNo,
              id:personal.personnelId

          })
        }

      else this.form.reset()
    })
  }

  get formControl() {
    return this.form.controls;
  }


  ngAfterViewInit(): void {
    this.value?.pipe(startWith(null), pairwise()).subscribe(v => {
      const [prev, curr] = v
      if (!curr)
        return this.form.reset();
      if (curr !== prev) {
        if (curr)
          this.fetchUserById(curr)
        else this.form.reset();
      }
    })
    // this.form.get("nationalNo").valueChanges.pipe(debounceTime(100)).subscribe(nationalNo => {
      // if (personalId) {
        // if (personalId.length === 10) {
          // if (this.personalType === PersonalTypeEnum.Duty)
    //         this.getPersonalById(nationalNo)
          // else
            // this.getPersonalById(personalId, PersonalTypeEnum.Personal)
        // }
      // }
    // })
  }

  getPersonalById(nationalNo: string |number) {
    this.loading = true
    if(this.personalType===PersonalTypeEnum.Duty){
      this.volunteerInfoService.getByTypeAndCode(nationalNo).subscribe({
        next: res => {
          if (res)
            this.onPersonalSelect.emit(res)
          else
            this.onPersonalSelect.emit(null)
          this.loading = false
        },
        error: () => this.loading = false
      })

    }else{
    this.personalService.getByTypeAndCode(nationalNo).subscribe({
      next: res => {
        if (res.length > 0)
          this.onPersonalSelect.emit(res[0])
        else
          this.onPersonalSelect.emit(null)
        this.loading = false
      },
      error: () => this.loading = false
    })
  }
  }

  onClickOpenSearchPersonalModal() {
    this.dialogService.open(PersonalFinderSearchModalComponent, {
      header: this.componentTitle,
      width: '70%',
      maximizable: true,
      contentStyle: { "padding-bottom": "6rem" },
      data: {
        onPersonalSelect: this.onPersonalSelect,
        personalType:this.personalType
      }
    });
  }
  onClickClearPersonal() {
    this.form.reset()
    this.onPersonalSelect.emit(null)
  }

  async writeValue(data: number | null) {
    if (data) {
      this.fetchUserById(data)
    } else {
      this.form.reset();
    }
  }
  registerOnChange(fn: any): void {    
    this.form.valueChanges
      .pipe(
        map(() => !this.form.invalid ? this.form.getRawValue().id : null)
      )
      .subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.form.statusChanges.subscribe(fn);
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  fetchUserById(personalId: number) {
    if(this.personalType===PersonalTypeEnum.Duty){
      this.volunteerInfoService.fetchUserById(personalId).subscribe({
        next: res => {
            this.getPersonalById(res.nationalNo)
        }
      })
    } else{
      this.getPersonalById(personalId)

  }
  }
}
