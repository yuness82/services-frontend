import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RemoveModalComponent } from './remove-modal.component';
import { MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@NgModule({
  declarations: [RemoveModalComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    ProgressSpinnerModule,
    TableModule,
    ToastModule,
    ConfirmDialogModule
  ],
  exports: [
    RemoveModalComponent,
  ],
  providers: [
    MessageService
  ]
})
export class RemoveModalModule { }
