import { ConfirmEntryModule } from '@/components/confirm-entry/confirm-entry.module';
import { DatePickerModule } from '@/components/date-picker/date-picker.module';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedModule } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { DialogService } from 'primeng/dynamicdialog';
import { AuthComponent } from './auth/auth.component';
import { PagesComponent } from './pages.component';
import { PagesRoutingModule } from './pages.routing.module';



@NgModule({
  declarations: [
    PagesComponent,
    AuthComponent
  ],
  exports: [PagesComponent],
  imports: [
    CommonModule,
    PagesRoutingModule,
    CardModule,
    SharedModule,
    ConfirmEntryModule,
    DatePickerModule,

  ],
  providers: [
    DialogService,
  ]
})
export class PagesModule { }
