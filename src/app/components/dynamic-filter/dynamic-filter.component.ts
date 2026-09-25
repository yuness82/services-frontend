import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { BehaviorSubject, Subject } from "rxjs";
import { IFormStructure } from "./form.type";
import { PersonalTypeEnum } from "@/@enums/PersonalType.enum";

@Component({
  selector: "aja-dynamic-filter",
  templateUrl: "./dynamic-filter.component.html",
  styleUrls: ['dynamic-filter.style.scss']
})
export class DynamicFilterComponent implements OnInit, AfterViewInit {
  @Input() formOptions: IFormStructure[] = [];
  @Input() submitAfterReset: boolean = true;
  @Input() isNeedToFill: boolean = true;
  @Output() onFilterForm: EventEmitter<IFormStructure[]> = new EventEmitter();
  @Output() onFormValueChange: EventEmitter<IFormStructure[]> = new EventEmitter();
  @Output() onFormReset: EventEmitter<IFormStructure[]> = new EventEmitter();
  @Input() onChangeFilterValue: BehaviorSubject<{
    [key: string]: null | string | number | boolean;
  }>;
  @Input() loading$: BehaviorSubject<boolean>;

  @Input() pageTitle: string = "";
  @Input() toggleable: boolean = true;
  loading:boolean=false
  personalType=PersonalTypeEnum.Duty
  form: FormGroup;

  formValues: Subject<any> = new Subject();

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {
    this.loading$?.subscribe(res=>{
      this.loading=res
    })
    let formGroup: { [key: string]: any } = {};
    this.formOptions.forEach((control) => {
      var validations=null
      if(control?.validations) {
         validations=control?.validations.map(item=>item.validation)
      }      
      formGroup[control.name] = [control.defaultValue ?? null,validations];
    });
    this.form = this.fb.group(formGroup);
    this.form.valueChanges.subscribe((res)=>{          
      this.onFormValueChange.emit(res)
    })
    this.onChangeFilterValue?.subscribe((v) => {            
      if (v) this.form.patchValue(v);
      
    });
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
    this.form.reset();
    this.onFormReset.emit(this.form.value);
  }
  onSubmitForm() {
    this.onFilterForm.emit(this.form.value);
  }
  isFormEmpty() {
    const { type, ...formValues } = this.form.value;
    return (
      Object.values(formValues)
        .map((v) => (v ?? "").toString())
        .join("") === ""
    );
  }
  isFormDirty() {
    const { type, ...formValues } = this.form.value;
    if (
      Object.values(formValues)
        .map((v) => ((!!v && v !== null) ?? "").toString())
        .join("") &&
      this.form.dirty
    ) {
      return true;
    } else return false;
  }
}
