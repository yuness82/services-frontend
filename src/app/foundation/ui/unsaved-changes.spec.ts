import { ElementRef } from '@angular/core';
import { EditBoundaryDirective, UnsavedChanges, allowEditLeave } from './unsaved-changes';
describe('Application editing boundary', () => {
    let service: UnsavedChanges, boundary: EditBoundaryDirective, host: HTMLElement, input: HTMLInputElement;
    beforeEach(() => {
        service = new UnsavedChanges();
        host = document.createElement('div');
        input = document.createElement('input');
        input.setAttribute('data-edit-group', 'terms');
        host.append(input);
        document.body.append(host);
        boundary = new EditBoundaryDirective(service, new ElementRef(host));
    });
    afterEach(() => {
        boundary.ngOnDestroy();
        host.remove();
    });
    const edit = (b: EditBoundaryDirective, i: HTMLInputElement) => b.changed({ target: i } as unknown as Event);
    it('clean navigation does not ask for confirmation', () => {
        expect(service.canLeave()).toBeTrue();
        expect(document.querySelector('dialog')).toBeNull();
    });
    it('keeps local values when stay is selected', async () => {
        input.value = '9007199254740993.01';
        edit(boundary, input);
        const result = service.canLeave();
        (document.querySelector('dialog button') as HTMLButtonElement).click();
        expect(await result).toBeFalse();
        expect(input.value).toBe('9007199254740993.01');
        expect(boundary.dirty).toBeTrue();
    });
    it('requires explicit discard and resumes the original UI action once', async () => {
        edit(boundary, input);
        const action = jasmine.createSpy();
        expect(allowEditLeave(boundary, action)).toBeFalse();
        (document.querySelector('dialog button:last-child') as HTMLButtonElement).click();
        await Promise.resolve();
        expect(action).toHaveBeenCalledTimes(1);
        expect(boundary.dirty).toBeFalse();
    });
    it('Escape keeps the form and restores an allowed future decision', async () => {
        edit(boundary, input);
        const result = boundary.canLeave();
        document.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
        expect(await result).toBeFalse();
        expect(boundary.dirty).toBeTrue();
    });
    it('pending or uncertain operation blocks navigation even when input is clean', () => {
        boundary.pending = { key: 'synthetic' };
        expect(boundary.canLeave()).toBeFalse();
        expect(boundary.notice).toContain('بازیابی');
        expect(document.querySelector('dialog')).toBeNull();
    });
    it('saving one command does not discard another form group', () => {
        edit(boundary, input);
        input.setAttribute('data-edit-group', 'manager');
        edit(boundary, input);
        boundary.saved('terms');
        expect(boundary.dirty).toBeTrue();
        boundary.saved('manager');
        expect(boundary.dirty).toBeFalse();
    });
    it('warns before reload or closing with dirty or uncertain state', () => {
        edit(boundary, input);
        const event = new Event('beforeunload', { cancelable: true });
        boundary.beforeUnload(event as BeforeUnloadEvent);
        expect(event.defaultPrevented).toBeTrue();
        boundary.saved();
        const clean = new Event('beforeunload', { cancelable: true });
        boundary.beforeUnload(clean as BeforeUnloadEvent);
        expect(clean.defaultPrevented).toBeFalse();
    });
    it('ignores untracked controls and clears registration on destruction', () => {
        input.removeAttribute('data-edit-group');
        edit(boundary, input);
        expect(boundary.dirty).toBeFalse();
        boundary.ngOnDestroy();
        expect(service.active).toBeNull();
    });
});
