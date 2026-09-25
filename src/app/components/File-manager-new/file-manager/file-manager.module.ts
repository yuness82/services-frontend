
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { PanelModule } from 'primeng/panel';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { FileManagerNewComponent } from './file-manager-new.component';



@NgModule({
  declarations: [
    FileManagerNewComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ProgressSpinnerModule,
    TableModule,
    ToastModule,
    ConfirmDialogModule,
    TooltipModule,
    PanelModule,
    InputTextModule
  ],
  exports: [
    FileManagerNewComponent
  ],
  providers: [
    MessageService
  ]
})
export class FileManagerNewModule { }
