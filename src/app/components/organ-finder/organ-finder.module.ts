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
import { OrganFinderSearchModalComponent } from './components/organ-finder-search-modal/organ-finder-search-modal.component';
import { OrganFinderComponent } from './organ-finder.component';
import { PickListModule } from 'primeng/picklist';
import { MultiSelectModule } from 'primeng/multiselect';
import { DropdownModule } from 'primeng/dropdown';
import { VirtualTreeComponent } from './virtual-tree/virtual-tree.component';
import { ScrollingModule } from '@angular/cdk/scrolling';



@NgModule({
  declarations: [
    OrganFinderComponent,
    OrganFinderSearchModalComponent,
    VirtualTreeComponent,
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
    
  ],
  providers: [DialogService],
  exports: [
    OrganFinderComponent,
    VirtualTreeComponent,
  ]
})
export class OrganFinderModule { }
