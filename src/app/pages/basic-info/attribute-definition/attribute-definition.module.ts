import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PanelModule } from 'primeng/panel';
import { DynamicTableModule } from '@/components/table/dynamic-table.module';
import { EditableRow, TableModule } from 'primeng/table';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { AttributeDefinitionModifyCreateComponent } from './components/modify-create/modify-create.component';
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
import { AttributeDefinitionComponent } from './attribute-definition.component';
import { AttributeDefinitionListComponent } from './components/list/list.component';
import { AttributeDefinitionRoutingModule } from './attribute-definition-route.module';


@NgModule({
    declarations: [
        AttributeDefinitionComponent,
        AttributeDefinitionListComponent,
        AttributeDefinitionModifyCreateComponent,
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
        AttributeDefinitionRoutingModule,
    ],
    exports: [],
    providers: [ToPersianDatePipe,
        ConfirmationService,
        EditableRow,
        DialogModule,
        { provide: MessageService },],
})
export class AttributeDefinitionModule { }