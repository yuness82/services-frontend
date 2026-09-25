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
import { LoanComponent } from './loan.component';
import { LoanRoutingModule } from './loan-routing.module';
import { PersonelFinderModule } from '@/components/personel-finder/personel-finder.module';
import { ConfirmationService } from 'primeng/api';
import { DynamicFilterModule } from '@/components/dynamic-filter/dynamic-filter.module';
import { NonPaymentComponent } from './non-payment/non-payment.component';
import { NonPaymentListComponent } from './non-payment/components/list/list.component';
import { NonPaymentModifyCreateComponent } from './non-payment/components/modify-create/modify-create.component';
import { LoanInfoListComponent } from './loan-info/component/list/list.component';

@NgModule({
  declarations: [
    LoanComponent,
    // LoanInfoListComponent,
    // NonPaymentComponent,
    // NonPaymentListComponent,
    // NonPaymentModifyCreateComponent,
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
    LoanRoutingModule,
    PersonelFinderModule,
  ],
  providers: [
    ConfirmationService,

  ],
  exports: [LoanComponent]

})

export class LoanModule { }
