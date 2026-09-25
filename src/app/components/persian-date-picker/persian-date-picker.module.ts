import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IsoStringToPersianDatePipe, PersianDatePickerComponent } from './persian-date-picker.component';
import { NgPersianDatepickerModule } from 'ng-persian-datepicker';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { InputMaskModule } from 'primeng/inputmask';

@NgModule({
  declarations: [
    PersianDatePickerComponent,
    IsoStringToPersianDatePipe
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    NgPersianDatepickerModule,
    ToastModule,
    InputMaskModule
  ],
  exports: [
    PersianDatePickerComponent,
    IsoStringToPersianDatePipe
  ],
  providers: [
    MessageService
  ]
})
export class PersianDatePickerModule { }
