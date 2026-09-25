import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrganTreeComponent } from './organ-tree.component';
import { TreeModule } from 'primeng/tree';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { PanelModule } from 'primeng/panel';



@NgModule({
  declarations: [
    OrganTreeComponent
  ],
  imports: [
    CommonModule,
    TreeModule,
    InputTextModule,
    FormsModule,
    ReactiveFormsModule,
    DropdownModule,
    PanelModule
  ],
  exports: [OrganTreeComponent]

})
export class OrganTreeModule { }
