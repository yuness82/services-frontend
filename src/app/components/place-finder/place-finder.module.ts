import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PlaceFinderComponent } from './place-finder.component';
import { TreeModule } from 'primeng/tree';
import { TooltipModule } from 'primeng/tooltip';
import { PlaceFinderSearchModalComponent } from './components/job-finder-search-modal/place-finder-search-modal.component';
import {DropdownModule} from 'primeng/dropdown';


@NgModule({
  declarations: [
    PlaceFinderComponent,
    PlaceFinderSearchModalComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ToastModule,
    InputTextModule,
    ButtonModule,
    TreeModule,
    TooltipModule,
    DropdownModule
  ],
  exports: [
    PlaceFinderComponent
  ]
})
export class PlaceFinderModule { }
