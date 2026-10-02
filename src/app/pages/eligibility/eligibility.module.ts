import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { PersianDatePickerModule } from '@/components/persian-date-picker/persian-date-picker.module';
import { ToPersianDateModule } from '@/components/to-persian-date/to-persian-date.module';
import { UiMessageErrModule } from '@/components/ui-message-err/ui-message-err.module';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { StepsModule } from 'primeng/steps';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { EligibilityRoutingModule } from './eligibility-routing.module';
import { EligibilityComponent } from './eligibility.component';

@NgModule({
    declarations: [EligibilityComponent],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        EligibilityRoutingModule,
        StepsModule,
        ButtonModule,
        InputTextModule,
        InputNumberModule,
        DropdownModule,
        TableModule,
        ToastModule,
        PersianDatePickerModule,
        UiMessageErrModule,
        ToPersianDateModule,
    ],
})
export class EligibilityModule {}
