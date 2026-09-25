import { Component, Output, Input, EventEmitter } from '@angular/core';

@Component({
    selector: 'aja-filter-buttons',
    templateUrl: './filter-buttons.component.html',
    styleUrls: ['./filter-buttons.component.scss'],
})
export class FilterButtonsComponent {
    @Output() clickOk: EventEmitter<any> = new EventEmitter<any>();
    @Output() clickReset: EventEmitter<any> = new EventEmitter<any>();
    @Input() resetButtonVisibility: boolean;
    @Input() okButtonDisable?: boolean;

    constructor() {}

    handleClickOk() {
        this.clickOk.emit();
    }

    handleClickReset() {
        this.clickReset.emit();
    }
}
