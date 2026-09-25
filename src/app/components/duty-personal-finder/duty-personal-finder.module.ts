import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PanelModule } from 'primeng/panel';
import { PersonalFinderModule } from '../personal-finder/personal-finder.module';
import { DutyPersonalFinderComponent } from './duty-personal-finder.component';
import { TooltipModule } from 'primeng/tooltip';



@NgModule({
  declarations: [
    DutyPersonalFinderComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PanelModule,
    InputTextModule,
    PersonalFinderModule,
    TooltipModule
  ],
  exports: [DutyPersonalFinderComponent]
})
export class DutyPersonalFinderModule { }
