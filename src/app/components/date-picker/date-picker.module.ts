import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatePickerComponent, ToPersianDatePipe } from './date-picker.component';
import { NgPersianDatepickerModule } from 'ng-persian-datepicker';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputMaskModule } from 'primeng/inputmask';



@NgModule({
  declarations: [
    DatePickerComponent,
    ToPersianDatePipe
  ],
  imports: [
    CommonModule,
    NgPersianDatepickerModule,
    FormsModule,
    ReactiveFormsModule,
    InputMaskModule
  ],
  exports: [
    DatePickerComponent
  ],
  providers: [ToPersianDatePipe]
})
export class DatePickerModule { }
