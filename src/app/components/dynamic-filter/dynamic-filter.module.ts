import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { DynamicFilterComponent } from './dynamic-filter.component';
import { PlaceFinderModule } from '../place-finder/place-finder.module';
import { OrganFinderModule } from '../organ-finder/organ-finder.module';  
import { MultiSelectModule } from 'primeng/multiselect';
import { InputTextModule } from 'primeng/inputtext';
import { InputSwitchModule } from 'primeng/inputswitch';
import { DropdownModule } from 'primeng/dropdown';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { PersonalFinderModule } from '../personal-finder/personal-finder.module';
import { PanelModule } from 'primeng/panel';
import { DutyPersonalFinderModule } from '../duty-personal-finder/duty-personal-finder.module';
import {InputMaskModule} from 'primeng/inputmask';
import { InputNumberModule } from 'primeng/inputnumber';
import { PersianDatePickerModule } from '../persian-date-picker/persian-date-picker.module';
import { ApplicantFinderModule } from '../applicant-finder/applicant-finder.module';


@NgModule({
  declarations: [
    DynamicFilterComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PanelModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    InputSwitchModule,
    MultiSelectModule,
    OrganFinderModule,
    // PlaceFinderModule,
    AutoCompleteModule,
    PersonalFinderModule,
    DutyPersonalFinderModule,
    InputMaskModule,
    InputNumberModule,
    PersianDatePickerModule,
    ApplicantFinderModule


  ],
  exports: [DynamicFilterComponent]
})
export class DynamicFilterModule { }
