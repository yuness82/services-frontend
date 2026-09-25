import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputTextModule } from 'primeng/inputtext';
import { PanelModule } from 'primeng/panel';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { TreeModule } from 'primeng/tree';
import { CustomOrganSelectComponent } from './custom-organ-select.component';
import { PickListModule } from 'primeng/picklist';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { VirtualTreeComponent } from '../organ-finder/virtual-tree/virtual-tree.component';
import { OrganFinderModule } from '../organ-finder/organ-finder.module'; 
import { CardModule } from 'primeng/card';



@NgModule({
  declarations: [
    CustomOrganSelectComponent,

  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PanelModule,
    InputTextModule,
    TreeModule,
    ToastModule,
    TooltipModule,
    DynamicDialogModule,
    ScrollingModule,
    CommonModule,
    ButtonModule,
    DropdownModule,
    OrganFinderModule,
    CardModule,
  ],
  providers: [DialogService],
  exports: [
    CustomOrganSelectComponent,

  ]
})
export class CustomOrganSelectModule { }
