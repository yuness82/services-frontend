import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmEntryComponent } from './confirm-entry.component';
import { ButtonModule } from 'primeng/button';

@NgModule({
    declarations: [ConfirmEntryComponent],
    imports: [CommonModule, ButtonModule],
    exports: [ConfirmEntryComponent],
})
export class ConfirmEntryModule {}
