import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { JoinListWithCommaPipe, PersonFinderSearchModalComponent } from './components/person-finder-search-modal/person-finder-search-modal.component';
import { GeneralPersonalFinderComponent } from './general-personal-finder.component';
import { DefaultValueModule } from '../../../@directives/default-value.module';



@NgModule({
  declarations: [
    GeneralPersonalFinderComponent,
    PersonFinderSearchModalComponent,
    JoinListWithCommaPipe
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    TableModule,
    TooltipModule,
    DropdownModule,
    InputTextModule,
    DefaultValueModule
  ],
  exports: [
    GeneralPersonalFinderComponent,
    JoinListWithCommaPipe
  ]
})
export class GeneralPersonalFinderModule { }
