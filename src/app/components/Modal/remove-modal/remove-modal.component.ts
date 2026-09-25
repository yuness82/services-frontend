import { Component, Input } from '@angular/core';
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'aja-remove-modal',
    templateUrl: 'remove-modal.template.html',
    styleUrls: ['remove-modal.style.scss'],
})
export class RemoveModalComponent {
    @Input() key: string;
    @Input() content: string;

    constructor(private confirmationService: ConfirmationService) {}
}
