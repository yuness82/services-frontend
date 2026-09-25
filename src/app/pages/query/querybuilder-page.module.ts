import { NgModule } from "@angular/core";
import { CardModule } from "primeng/card";
import { TableModule } from "primeng/table";
import { InputTextModule } from "primeng/inputtext";
import { InputTextareaModule } from "primeng/inputtextarea";
import { ListboxModule } from "primeng/listbox";
import { MultiSelectModule } from "primeng/multiselect";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { ButtonModule } from "primeng/button";
import { DropdownModule } from "primeng/dropdown";

import {SelectButtonModule} from 'primeng/selectbutton';
import {RadioButtonModule} from 'primeng/radiobutton';
// import { QueryBuilder } from "./querybuilder-page.component";
import { CommonModule } from "@angular/common";
import { UiMassageErrModule } from "@/@theme/components/ui-massage-err copy/ui-massage-err.module";
import { OrganFinderModule } from "@/components/organ-finder/organ-finder.module";
import { PersianDatePickerModule } from "@/components/persian-date-picker/persian-date-picker.module";
@NgModule({
  declarations: [/* QueryBuilder */],
  imports: [
    CardModule,
    MultiSelectModule,
    RadioButtonModule,
    InputTextareaModule,
    SelectButtonModule,
    OrganFinderModule,
    UiMassageErrModule,
    TableModule,
    InputTextModule,
    ListboxModule,
    ReactiveFormsModule,
    PersianDatePickerModule,
    FormsModule,
    ButtonModule,
    DropdownModule,
    CommonModule,
  ],
  providers: [],
  exports: [],
})
export class QueryBuilderModule {}
