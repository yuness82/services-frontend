import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilterButtonsComponent } from './filter-buttons.component';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';



@NgModule({
  declarations: [FilterButtonsComponent],
  imports: [
    CommonModule,
    ButtonModule,
    TooltipModule
  ],
  exports:[FilterButtonsComponent]
})
export class FilterButtonsModule { }
