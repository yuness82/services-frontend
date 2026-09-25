import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoanInfoComponent } from './loan-info.component';
import { DropdownModule } from "primeng/dropdown";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NgPersianDatepickerModule } from "ng-persian-datepicker";
import { AutoCompleteModule } from "primeng/autocomplete";
import { ToastModule } from "primeng/toast";
import { TableModule } from "primeng/table";
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { RouterModule } from "@angular/router";
import { LoanInfoRoutingModule } from './loan-info-routing.module';
import { CreateUpdateComponent } from './component/create-update/create-update.component';
import { LoanInfoListComponent } from './component/list/list.component';
import { PanelModule } from 'primeng/panel';

import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { DefaultValueModule } from '@/@directives/default-value.module';
import { HasPermissionModule } from '@/@directives/has-permission.module';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { ToPersianDateModule } from '@/components/to-persian-date/to-persian-date.module';
import { DialogModule } from 'primeng/dialog';
import { InputMaskModule } from 'primeng/inputmask';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { InputSwitchModule } from 'primeng/inputswitch';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { BadgeModule } from 'primeng/badge';

@NgModule({
  declarations: [
    LoanInfoComponent,
    LoanInfoListComponent,
    CreateUpdateComponent,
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
    ConfirmDialogModule,
    RouterModule,
    LoanInfoRoutingModule,
    DynamicFilterModule,
    DefaultValueModule,
    PersianDatePickerModule,
    ToPersianDateModule,
    DialogModule,
    InputMaskModule,
    InputTextModule,
    ButtonModule,
    InputSwitchModule,
    DynamicTableModule,
    BadgeModule
  ]
})
export class LoanInfoModule { }
