import { NgModule } from '@angular/core';
import { ResendPersonalSelectionModal } from './resend-personal-selection.component';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ReactiveFormsModule } from '@angular/forms';
import { PaginatorModule } from 'primeng/paginator';

@NgModule({
    declarations: [ResendPersonalSelectionModal],
    imports: [
        PanelModule, 
        TableModule, 
        ButtonModule, 
        InputTextModule,
        DialogModule,
        ReactiveFormsModule,
        PaginatorModule
    ],
    exports: [ResendPersonalSelectionModal],
})
export class ResendPersonSelectionModule {}
