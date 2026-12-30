import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LoanComponent } from './loan.component';
import { LoanRoutingModule } from './loan-routing.module';

@NgModule({
  declarations: [
    LoanComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    LoanRoutingModule,
  ],
  exports: [LoanComponent]

})

export class LoanModule { }
