import { Component, EventEmitter, Input, OnInit, Output, forwardRef } from "@angular/core";
import { FormBuilder, FormGroup, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DialogService } from "primeng/dynamicdialog";
import { map } from "rxjs";
import { PersonFinderSearchModalComponent } from "./components/person-finder-search-modal/person-finder-search-modal.component";

@Component({
  selector: 'aja-general-personal-finder',
  templateUrl: './general-personal-finder.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GeneralPersonalFinderComponent),
      multi: true,
    },
  ],
})
export class GeneralPersonalFinderComponent implements OnInit {
  form: FormGroup;
  @Output() onUserSelect = new EventEmitter<any>();
  @Input() disabled: boolean = false
  @Input() hasProperty: boolean = false

  constructor(
    private fb: FormBuilder,
    public dialogServiceprime: DialogService
  ) {
    this.form = this.fb.group({
      control: null,
      personalListTitle: null,
    });
  }
  get formControl() {
    return this.form.controls
  }

  ngOnInit(): void {
    this.onUserSelect.subscribe(async personalList => {
      if (!personalList) {
        return this.form.patchValue({
          control: null,
          personalListTitle: null
        })
      }
      this.form.patchValue({
        control: personalList.map((person) => person.id),
        personalListTitle: personalList.map((person) => `${person.firstName} ${person.lastName}`).join(' - ')
      })
    })
  }

  onClickOpenSearchModal = () => {
    this.dialogServiceprime.open(PersonFinderSearchModalComponent, {
      header: 'جستجوی پیشرفته اطلاعات پرسنل',
      width: '80%',
      maximizable: true,
      contentStyle: { "padding-bottom": "3rem", "overflow-y": "auto" },
      data: {
        parentFormData: this.form,
        onUserSelect: this.onUserSelect,
        hasProperty: this.hasProperty
      }
    })
  };

  clear() {
    this.form.patchValue({
      control: null,
      personalListTitle: null
    })
    this.onUserSelect.emit(null)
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
}
