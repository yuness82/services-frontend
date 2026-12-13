import { CommonModule } from "@angular/common";
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RouterModule } from "@angular/router";
import { ConfirmationService, MessageService } from "primeng/api";
import { AutoCompleteModule } from "primeng/autocomplete";
import { BadgeModule } from "primeng/badge";
import { ButtonModule } from "primeng/button";
import { CardModule } from "primeng/card";
import { CheckboxModule } from "primeng/checkbox";
import { ConfirmDialogModule } from "primeng/confirmdialog";
import { DialogModule } from "primeng/dialog";
import { InputNumberModule } from "primeng/inputnumber";
import { InputTextModule } from "primeng/inputtext";
import { ListboxModule } from "primeng/listbox";
import { MultiSelectModule } from "primeng/multiselect";
import { PaginatorModule } from "primeng/paginator";
import { EditableRow, TableModule } from "primeng/table";
import { ToastModule } from "primeng/toast";
import { TooltipModule } from "primeng/tooltip";
import { HasPermissionModule } from "../../@directives/has-permission.module";

import { UiMassageErrModule } from "@/@theme/components/ui-massage-err copy/ui-massage-err.module";
import { DynamicFilterModule } from "@/components/dynamic-filter/dynamic-filter.module";
import { OrganFinderModule } from "@/components/organ-finder/organ-finder.module"; 
import { InputSwitchModule } from "primeng/inputswitch";
import { PanelModule } from "primeng/panel";
import { DefaultValueModule } from "../../@directives/default-value.module";
import { AddEditBaseInfoComponent } from "./base-info/add/add-base-info.component";
import { BaseInfoComponent } from "./base-info/base-info.component";
import { AddEditBaseItemComponent } from "./base-item/add-edit/add-base-item.component";
import { BaseItemComponent } from "./base-item/base-item.component";
import { BasicInfoRoutingModule } from "./basic-info-routing.module";
import { BasicInfoComponent } from "./basic-info.component";
import { ToPersianDatePipe } from "@/shared/pipes/to-persian-date/to-persian-date.pipe";
import { PersianDatePickerModule } from "@/components/persian-date-picker/persian-date-picker.module";
import { AttributeDefinitionModule } from "./attribute-definition/attribute-definition.module";

@NgModule({
  declarations: [
    BasicInfoComponent,
    BaseInfoComponent,
    BaseItemComponent,
    AddEditBaseInfoComponent,
    AddEditBaseItemComponent,
  ],
  exports: [],
  providers: [
    ToPersianDatePipe,
    ConfirmationService,
    EditableRow,
    DialogModule,
    { provide: MessageService },
  ],
  imports: [
    ReferenceUiModule,
    DynamicFilterModule,
    PersianDatePickerModule,
    CardModule,
    CheckboxModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    ListboxModule,
    OrganFinderModule,
    AutoCompleteModule,
    MultiSelectModule,
    BadgeModule,
    BasicInfoRoutingModule,
    ButtonModule,
    CommonModule,
    FormsModule,
    InputTextModule,
    PaginatorModule,
    ReactiveFormsModule,
    TooltipModule,
    TableModule,
    ToastModule,
    HasPermissionModule,
    RouterModule,
    DialogModule,
    ConfirmDialogModule,
    UiMassageErrModule,
    PanelModule,
    InputSwitchModule,
    DefaultValueModule,
    AttributeDefinitionModule

  ],
})
export class BasicInfoModule {}
