import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelModule } from 'primeng/panel';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { TableModule } from 'primeng/table';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { LoanPaymentsModifyCreateComponent } from './components/modify-create/modify-create.component';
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
import { LoanPaymentsComponent } from './loan-payments.component';
import { LoanPaymentsListComponent } from './components/list/list.component';
import { LoanPaymentsRoutingModule } from './loan-payments-route.module';
import { OrganFinderModule } from '@/components/organ-finder/organ-finder.module'; 
import { OrganSelectModule } from '@/components/organ-select/organ-select.module';
import { ConfirmationService } from 'primeng/api';
import { CardModule } from 'primeng/card';


@NgModule({
    declarations: [
        LoanPaymentsComponent,
        LoanPaymentsListComponent,
        LoanPaymentsModifyCreateComponent,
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
        LoanPaymentsRoutingModule,
        OrganFinderModule,
        OrganSelectModule,
        CardModule,
    ],
    providers: [ConfirmationService]

})
export class LoanPaymentsModule { }