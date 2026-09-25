import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PersonalFinderComponent } from './personal-finder.component';
import { PersonalFinderSearchModalComponent } from './personal-finder-search-modal/personal-finder-search-modal.component';
import { TableModule } from 'primeng/table';
import { ReactiveFormsModule } from '@angular/forms';
import { DynamicDialogModule } from 'primeng/dynamicdialog';
import { InputMaskModule } from 'primeng/inputmask';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { OrganTreeModule } from '../organ-tree/organ-tree.module';
import { DefaultValueModule } from '@/@directives/default-value.module';
import { PersianDatePickerModule } from '../persian-date-picker/persian-date-picker.module';



@NgModule({
  declarations: [
    PersonalFinderComponent,
    PersonalFinderSearchModalComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    DynamicDialogModule,
    InputMaskModule,
    ButtonModule,
    TooltipModule,
    InputTextModule,
    DropdownModule,
    OrganTreeModule,
    DefaultValueModule,
    PersianDatePickerModule
  ],
  exports: [PersonalFinderComponent]
})
export class PersonalFinderModule { }
