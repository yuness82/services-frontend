import {
  Component,
  EventEmitter,
  forwardRef,
  OnInit,
  Output
} from "@angular/core";
import {
  ControlValueAccessor,
  FormBuilder,
  FormGroup,
  NG_VALUE_ACCESSOR,
  Validators,
} from "@angular/forms";
import { BehaviorSubject, map } from "rxjs";

@Component({
  selector: "aja-duty-personal-finder",
  templateUrl: "./duty-personal-finder.component.html",
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DutyPersonalFinderComponent),
      multi: true,
    },
  ],
})
export class DutyPersonalFinderComponent implements OnInit, ControlValueAccessor {
  @Output() onPersonalSelect = new EventEmitter<any>();
  form: FormGroup;
  disabled: boolean = false;
  personalId: BehaviorSubject<number> = new BehaviorSubject(null)

  constructor(
    private fb: FormBuilder,
  ) { }


  ngOnInit(): void {
    this.form = this.fb.group({
      PersonnelId: [null, Validators.required],
      DegreeTitle: [{ value: null, disabled: this.disabled }],
      OrganTitle: [{ value: null, disabled: this.disabled }],
      WorkingStatusTitle: [{ value: null, disabled: this.disabled }],
      SendDate: [{ value: null, disabled: this.disabled }],
      ReleaseDate: [{ value: null, disabled: this.disabled }],
    });
    
  }

  onPersonSelect(person) {
    this.onPersonalSelect.emit(person);
    if (!person)
      return this.form.reset()
    const { PersonnelId, ...personalInfo } = person

    this.form.patchValue({
      ...personalInfo,
      SendDate: personalInfo.SendDate ?? '-',
      ReleaseDate: personalInfo.ReleaseDate ?? '-',
      PersonnelId: +PersonnelId
    });
  }

  get formControl() {
    return this.form.controls;
  }

  writeValue(obj: any): void {
    if (obj)
      this.personalId.next(obj)
    else {
      this.form.reset()
      this.personalId.next(null)
    }
  }
  registerOnChange(fn: any): void {
    this.form.valueChanges
      .pipe(
        map((x) => !this.form.invalid ? this.form.getRawValue()?.PersonnelId : null),
      )
      .subscribe(fn);
  }
  registerOnTouched(fn: any): void {
    this.form.statusChanges.subscribe(fn);
  }

  setDisabledState?(isDisabled: boolean): void {
    // isDisabled ? this.form.disable() : this.form.enable();
    this.disabled = isDisabled;
  }
}

