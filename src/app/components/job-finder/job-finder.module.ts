import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { JobFinderSearchModalComponent } from './components/job-finder-search-modal/job-finder-search-modal.component';
import { JobFinderComponent } from './job-finder.component';
import { NgModule } from '@angular/core';
import { DialogService } from 'primeng/dynamicdialog';

@NgModule({
    declarations: [JobFinderComponent, JobFinderSearchModalComponent],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        CardModule,
        ToastModule,
        TableModule,
        InputTextModule,
        ButtonModule,
        DropdownModule,
        ConfirmDialogModule,
    ],
    providers: [ConfirmationService,DialogService],
    exports: [JobFinderComponent],
})
export class JobFinderModule {}
