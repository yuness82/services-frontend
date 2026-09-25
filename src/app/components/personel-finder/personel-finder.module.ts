import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersonelFinderComponent } from './personel-finder.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { TreeModule } from 'primeng/tree';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectButtonModule } from 'primeng/selectbutton';
import { OrganTreeModule } from '../organ-tree/organ-tree.module';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import {DialogModule} from 'primeng/dialog';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { PersonelFinderAdvancedComponent } from './personel-finder-advanced.component';
import { DynamicTableModule } from '../table/dynamic-table.module';
import { TooltipModule } from 'primeng/tooltip';


@NgModule({
  declarations: [
    PersonelFinderComponent,
    PersonelFinderAdvancedComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    ToastModule,
    DialogModule,
    DynamicDialogModule,
    TableModule,
    CardModule,
    DropdownModule,
    MultiSelectModule,
    InputTextModule,
    CardModule,
    TooltipModule,
    ButtonModule,
    SelectButtonModule,
    OrganTreeModule,
    DynamicTableModule
  ],
  providers: [MessageService],
  exports: [
    PersonelFinderComponent
  ]
})
export class PersonelFinderModule { }
