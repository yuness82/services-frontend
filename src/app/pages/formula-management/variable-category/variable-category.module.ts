import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VariableCategoryComponent } from './variable-category.component';
import { DropdownModule } from "primeng/dropdown";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgPersianDatepickerModule } from "ng-persian-datepicker";
import { AutoCompleteModule } from "primeng/autocomplete";
import { ToastModule } from "primeng/toast";
import { TableModule } from "primeng/table";
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { RouterModule } from "@angular/router";
import { FormulaRoutingModule } from './variable-category-routing.module';
import { VariableCategoryModifyCreateComponent } from './component/create-update/create-update.component'; 
import { VariableCategoryListComponent } from './component/list/list.component';
import { PanelModule } from 'primeng/panel';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { DefaultValueModule } from '@/@directives/default-value.module';
import { HasPermissionModule } from '@/@directives/has-permission.module';
import { InputTextModule } from 'primeng/inputtext';

@NgModule({
  declarations: [
    VariableCategoryComponent,
    VariableCategoryListComponent,
    VariableCategoryModifyCreateComponent,
  ],
  imports: [
    CommonModule,
    PanelModule,
    DropdownModule,
    FormsModule,
    NgPersianDatepickerModule,
    ReactiveFormsModule,
    AutoCompleteModule,
    ToastModule,
    TableModule,
    HasPermissionModule,
    InputTextModule,
    ConfirmDialogModule,
    RouterModule,
    FormulaRoutingModule,
    DynamicFilterModule,
    DefaultValueModule
  ]
})
export class VariableCategoryModule { }
