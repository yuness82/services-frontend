import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TreeSelectModule } from 'primeng/treeselect';
import { ReportViewerComponent } from './report-viewer.component';


@NgModule({
  declarations: [
    ReportViewerComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TreeSelectModule
  ],
  exports: [
    ReportViewerComponent
  ],
  providers: [
    
  ]
})
export class ReportViewerModule { }
