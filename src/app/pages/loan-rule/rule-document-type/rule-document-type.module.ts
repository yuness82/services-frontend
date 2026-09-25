import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelModule } from 'primeng/panel';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { EditableRow, TableModule } from 'primeng/table';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { RuleDocumentTypeModifyCreateComponent } from './components/modify-create/modify-create.component';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputSwitchModule } from 'primeng/inputswitch';
import { BadgeModule } from 'primeng/badge';
import { ToPersianDatePipe } from '@/components/date-picker/date-picker.component';
import { ToPersianDateModule } from "@/components/to-persian-date/to-persian-date.module";
import { DefaultValueModule } from '@/@directives/default-value.module';
import { DialogModule } from 'primeng/dialog';
import { InputMaskModule } from 'primeng/inputmask';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleDocumentTypeComponent } from './rule-document-type.component';
import { RuleDocumentTypeListComponent } from './components/list/list.component';
import { RuleDocumentTypeRoutingModule } from './rule-document-type-route.module';
import { OrganFinderModule } from '@/components/organ-finder/organ-finder.module';  
import { OrganSelectModule } from '@/components/organ-select/organ-select.module';
import { CustomOrganSelectModule } from '@/components/custom-organ-select/custom-organ-select.module';
import { CardModule } from 'primeng/card';
import { SelectButtonModule } from 'primeng/selectbutton';
import { MultiSelectModule } from 'primeng/multiselect';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { InputNumberModule } from 'primeng/inputnumber';


@NgModule({
    declarations: [
        RuleDocumentTypeComponent,
        RuleDocumentTypeListComponent,
        RuleDocumentTypeModifyCreateComponent,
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
        RuleDocumentTypeRoutingModule,
        OrganFinderModule,
        OrganSelectModule,
        CustomOrganSelectModule,
        CardModule,
        SelectButtonModule,
        MultiSelectModule,
        ConfirmPopupModule,
        InputNumberModule,
    ],

})
export class RuleDocumentTypeModule { }