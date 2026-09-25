import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PlaceTreeSelectComponent } from './place-tree-select.component';
import {TreeSelectModule} from 'primeng/treeselect';


@NgModule({
  declarations: [
    PlaceTreeSelectComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TreeSelectModule
  ],
  exports: [
    PlaceTreeSelectComponent
  ],
  providers: []
})
export class PlaceTreeSelectModule { }
