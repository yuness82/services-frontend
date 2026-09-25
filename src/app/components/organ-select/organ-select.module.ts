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
import { PickListModule } from 'primeng/picklist';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';
import { CreateCustomFlowComponent } from './component/organ-select-modal.component';
import { OrganFinderModule } from '../organ-finder/organ-finder.module'; 
import { OrganSelectComponent } from './organ-selcet.component';
import { OrganTreeModule } from '../organ-tree/organ-tree.module'; 
import { BrowserModule } from '@angular/platform-browser';
import { CustomOrganSelectModule } from '../custom-organ-select/custom-organ-select.module';



@NgModule({
  declarations: [
    CreateCustomFlowComponent,
    OrganSelectComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PanelModule,
    InputTextModule,
    ButtonModule,
    TreeModule,
    ToastModule,
    TooltipModule,
    DynamicDialogModule,
    PickListModule,
    MultiSelectModule,
    DropdownModule,
    PanelModule,
    OrganFinderModule,
    OrganTreeModule,
    CustomOrganSelectModule,

  ],
  providers: [DialogService],
  exports: [
    CreateCustomFlowComponent,
    OrganSelectComponent
  ]
})
export class OrganSelectModule { }
