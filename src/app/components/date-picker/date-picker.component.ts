import {
  Component,
  forwardRef,
  Input,
  OnInit,
  Output,
  Pipe,
  PipeTransform,
  EventEmitter,
  AfterContentChecked
} from "@angular/core";
import {
  ControlValueAccessor,
  FormBuilder,
  FormGroup,
  NG_VALUE_ACCESSOR,
} from "@angular/forms";
import { IActiveDate } from "ng-persian-datepicker";
import { BehaviorSubject } from "rxjs";
import * as moment from "jalali-moment";
import { Jalali } from 'jalali-ts';
import { ToastService } from "@/@services/toast.service";
@Component({
  selector: "aja-date-picker",
  templateUrl: "./date-picker.component.html",
  styleUrls: ["./date-picker.component.scss"],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatePickerComponent),
      multi: true,
    },
  ],
})
export class DatePickerComponent implements OnInit,
  AfterContentChecked, ControlValueAccessor {
  @Input() placeholder = "";
  @Input() disable = false;
  @Input() control = null;
  @Output() onDate: EventEmitter<any> = new EventEmitter();
  date: BehaviorSubject<string> = new BehaviorSubject<string>("");
  disabled: boolean = false;
  dateString: string;
  form: FormGroup;
  maxDate: any = Jalali.parse(moment.from(new Date().toDateString(), 'en').locale('fa').format("YYYY/12/29")).valueOf();

  constructor(
    private toPersianDate: ToPersianDatePipe,
    private fb: FormBuilder,
    private toastService: ToastService
  ) {
    this.form = this.fb.group({
      dateInputMask: ''
    });
  }
  ngAfterContentChecked(): void {
    this.disabled = this.disable
  }

  ngOnInit(): void {
    this.disable ? this.disabled = true : this.disabled = false;
  }

  onSelect(event: IActiveDate): void {
    this.date.next(new Date(event.gregorian).toISOString());
    this.onDate.emit(new Date(event.gregorian).toISOString());
  }

  get dateValue() {
    return this.date.value
      ? this.toPersianDate.transform(this.date.value)
      : null;
  }

  onTouch: any = () => { };

  writeValue(d: string): void {
    this.date.next(moment.from(d, "fa").add(3, 'hour').add(30, 'minute').locale("en").toISOString());
    this.dateString = d;
  }
  registerOnChange(fn: any): void {
    this.date.subscribe((value) => {
      if (!value)
        return
      return fn(value)
    });
  }
  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    isDisabled ? this.form.disable() : this.form.enable();
    this.disabled = isDisabled;
  }

  private resetDate() {
    this.dateString = moment.from(new Date().toDateString(), 'en').locale('fa').format("YYYY/MM/DD");
    this.form.controls.dateInputMask.setValue(moment.from(new Date().toDateString(), 'en').locale('fa').format("YYYY/MM/DD"));
    this.form.controls.dateInputMask.setValue('');
    this.dateString = '';
    if (this.control) {

      this.control.reset();
    }
  }

  onComplete = (): boolean => {
    const year = +this.dateString.split('/')[0];
    var month = +this.dateString.split('/')[1];
    var day = +this.dateString.split('/')[2];

    if ((year - 3) > +moment.from(new Date().toLocaleString(), 'en').locale('fa').format('YYYY')) {
      this.toastService.toastSubject.next([
        { message: 'تاریخ وارد شده صحیح نمی باشد' }
      ]);
      this.resetDate();
      return true
    }

    if (month >= 6 && month <= 12) {
      if (day > 30 || day <= 0) {
        this.toastService.toastSubject.next([
          { message: 'تاریخ وارد شده صحیح نمی باشد' }
        ]);
        this.resetDate();
        return true
      }
    } else if (month > 0 && month < 6) {
      if (day > 31 || day <= 0) {
        this.toastService.toastSubject.next([
          { message: 'تاریخ وارد شده صحیح نمی باشد' }
        ]);
        this.resetDate();
        return true
      }
    } else {
      this.toastService.toastSubject.next([
        { message: 'تاریخ وارد شده صحیح نمی باشد' }
      ]);
      this.resetDate();
      return true
    }
    return false
  };

  onBlur = () => {
    if (!this.dateString) return
    if (this.dateString?.trim() != '') {
      const year = this.dateString.split('/')[0].includes("_") ? 0 : +this.dateString.split('/')[0];
      const month = this.dateString.split('/')[1].includes("_") ? 0 : +this.dateString.split('/')[1];
      const day = this.dateString.split('/')[2].includes("_") ? 0 : +this.dateString.split('/')[2];

      if ((year - 3) > +moment.from(new Date().toLocaleString(), 'en').locale('fa').format('YYYY')) {
        this.resetDate()
        return
      }
      else if (month >= 6 && month <= 12) {
        if (day > 30 || day <= 0) {
          this.resetDate()
          return
        }
      } else if (month > 0 && month < 6) {
        if (day > 31 || day <= 0) {
          this.resetDate()
          return
        }
      } else {
        this.resetDate()
        return
      }
    }
  }
}

@Pipe({
  name: "toPersianDate",
})
export class ToPersianDatePipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    if(!value)return null
    return moment
      .from(new Date(value as string).toISOString(), "en")
      .locale("fa")
      .format("YYYY/MM/DD");
  }
}
