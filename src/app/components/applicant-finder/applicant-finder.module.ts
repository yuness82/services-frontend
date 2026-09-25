import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { ApplicantFinderComponent } from './applicant-finder.component';
import { ApplicantFinderSearchModalComponent } from './applicant-finder-search-modal/applicant-finder-search-modal.component';



@NgModule({
  declarations: [
    ApplicantFinderComponent,
    ApplicantFinderSearchModalComponent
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
  exports: [ApplicantFinderComponent]
})
export class ApplicantFinderModule { }
