import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DynamicTableComponent } from './dynamic-table.component';
import { TableModule } from 'primeng/table';

@NgModule({
  declarations: [
    DynamicTableComponent
  ],
  exports: [
    DynamicTableComponent
  ],
  providers: [
    TableModule
  ],
  imports: [
    CommonModule,
    TableModule
  ]
})
export class DynamicTableModule { }
