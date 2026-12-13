import { fakeAsync, tick } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { PersianDatePickerComponent } from './persian-date-picker.component';
describe('Persian date control value accessor', () => {
    it('does not emit a user change for model writes or enabling/disabling', fakeAsync(() => {
        const component = new PersianDatePickerComponent(new FormBuilder(), new MessageService());
        const onChange = jasmine.createSpy('onChange'); component.registerOnChange(onChange);
        component.writeValue('2026-10-01'); tick(); component.setDisabledState(true); component.setDisabledState(false);
        component.writeValue(''); tick(); expect(onChange).not.toHaveBeenCalled();
    }));
});
