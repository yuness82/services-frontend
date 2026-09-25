import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PreviewDataTableWorkflowComponent } from './preview-data-table-workflow.component';
import { TableModule } from 'primeng/table';



@NgModule({
  declarations: [
    PreviewDataTableWorkflowComponent
  ],
  imports: [
    CommonModule,
    TableModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    PreviewDataTableWorkflowComponent
  ]
})
export class PreviewDataTableWorkflowModule { }
