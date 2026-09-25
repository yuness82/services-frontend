import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TreeSelectModule } from 'primeng/treeselect';
import { ReportViewerForDastoorComponent } from './report-viewer-dastoor.component';


@NgModule({
  declarations: [
    ReportViewerForDastoorComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TreeSelectModule
  ],
  exports: [
    ReportViewerForDastoorComponent
  ],
  providers: [
    
  ]
})
export class ReportViewerForDastoorModule { }
