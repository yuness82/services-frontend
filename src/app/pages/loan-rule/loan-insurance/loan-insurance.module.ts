import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelModule } from 'primeng/panel';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { TableModule } from 'primeng/table';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { LoanInsuranceModifyCreateComponent } from './components/modify-create/modify-create.component';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputSwitchModule } from 'primeng/inputswitch';
import { BadgeModule } from 'primeng/badge';
import { ToPersianDateModule } from "@/components/to-persian-date/to-persian-date.module";
import { DefaultValueModule } from '@/@directives/default-value.module';
import { DialogModule } from 'primeng/dialog';
import { InputMaskModule } from 'primeng/inputmask';
import { LoanInsuranceComponent } from './loan-insurance.component';
import { LoanInsuranceRoutingModule } from './loan-insurance-route.module';
import { LoanInsuranceListComponent } from './components/list/list.component';
import { CardModule } from 'primeng/card';
import { SelectButton, SelectButtonModule } from 'primeng/selectbutton';
import { MultiSelectModule } from 'primeng/multiselect';
import { ChipModule } from 'primeng/chip';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { InputNumberModule } from 'primeng/inputnumber';


@NgModule({
    declarations: [
        LoanInsuranceComponent,
        LoanInsuranceListComponent,
        LoanInsuranceModifyCreateComponent,
    ],
    imports: [
        CommonModule,
        DynamicTableModule,
        ReactiveFormsModule,
        TableModule,
        DefaultValueModule,
        FormsModule,
        DynamicFilterModule,
        ButtonModule,
        InputTextModule,
        InputMaskModule,
        TooltipModule,
        PanelModule,
        PersianDatePickerModule,
        DropdownModule,
        ToastModule,
        ConfirmDialogModule,
        InputSwitchModule,
        BadgeModule,
        ToPersianDateModule,
        DialogModule,
        LoanInsuranceRoutingModule,
        CardModule,
        SelectButtonModule,
        MultiSelectModule,
        ChipModule,
        ConfirmPopupModule,
        InputNumberModule,
    ],

})
export class LoanInsuranceModule { }