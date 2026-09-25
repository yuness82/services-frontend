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
import { PersonelFinderModule } from '@/components/personel-finder/personel-finder.module';
import { ConfirmationService } from 'primeng/api';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
// import { AccountPaybleValComponent } from './account-payble-val/account-payble-val.component';
// import { AccountPaybleValListComponent } from './account-payble-val/components/list/list.component';
// import { AccountPaybleValModifyCreateComponent } from './account-payble-val/components/modify-create/modify-create.component';
import { LicensingComponent } from './licensing.component';
import { StepsModule } from 'primeng/steps';
import { LicensingRoutingModule } from './licensing-routing.module';
// import { AccountPaybleValModule } from './account-payble-val/account-payble-val.module';

@NgModule({
  declarations: [
    LicensingComponent,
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
    DynamicFilterModule,
    TooltipModule,
    HasPermissionModule,
    PlaceFinderModule,
    DefaultValueModule,
    PersonelFinderModule,
    StepsModule,
    LicensingRoutingModule,
    // AccountPaybleValModule,
    // LicensingModule,


  ],
  providers: [
    ConfirmationService,

  ],
  exports: [LicensingComponent]

})

// export class LoanModule { }
export class LicensingModule { }
