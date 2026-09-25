import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ConfirmationModalComponent } from './confirmation-modal.component';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogModule } from 'primeng/dynamicdialog';



@NgModule({
  declarations: [ConfirmationModalComponent],
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    DynamicDialogModule
  ]
})
export class ConfirmationModalModule { }
