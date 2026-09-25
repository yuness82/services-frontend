import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelModule } from 'primeng/panel';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { EditableRow, TableModule } from 'primeng/table';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { RuleGainRateModifyCreateComponent } from './components/modify-create/modify-create.component';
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
import { RuleGainRateComponent } from './rule-gain-rate.component';
import { RuleGainRateListComponent } from './components/list/list.component';
import { RuleGainRateRoutingModule } from './rule-gain-rate-route.module';
import { CardModule } from 'primeng/card';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { InputNumberModule } from 'primeng/inputnumber';


@NgModule({
    declarations: [
        RuleGainRateComponent,
        RuleGainRateListComponent,
        RuleGainRateModifyCreateComponent,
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
        RuleGainRateRoutingModule,
        CardModule,
        SelectButtonModule,
        ConfirmPopupModule,
        InputNumberModule,
    ],

})
export class RuleGainRateModule { }