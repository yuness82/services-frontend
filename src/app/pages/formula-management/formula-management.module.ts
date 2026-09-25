import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PlaceFinderModule } from '@/components/place-finder/place-finder.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { DefaultValueModule } from '../../@directives/default-value.module';
import { HasPermissionModule } from '../../@directives/has-permission.module';
import { FormulaManagementComponent } from './formula-management.component';
import { FormulaManagementRoutingModule } from './formula-management-routing.module';
import { PersonelFinderModule } from '@/components/personel-finder/personel-finder.module';
import { ConfirmationService } from 'primeng/api';

@NgModule({
  declarations: [
    FormulaManagementComponent,

  ],
  imports: [
    CardModule,
    ButtonModule,
    InputTextareaModule,
    PanelModule,
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    DropdownModule,
    ToastModule,
    InputTextModule,
    ConfirmDialogModule,
    TooltipModule,
    HasPermissionModule,
    PlaceFinderModule,
    DefaultValueModule,
    FormulaManagementRoutingModule,
    PersonelFinderModule

  ],
  providers: [
    ConfirmationService,

  ],
  exports: [FormulaManagementComponent]

})
export class FormulaManagementModule { }
