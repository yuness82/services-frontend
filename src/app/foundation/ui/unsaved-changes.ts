import {
    Directive,
    ElementRef,
    EventEmitter,
    HostListener,
    Injectable,
    Input,
    OnDestroy,
    Output,
    inject,
} from '@angular/core';
import { CanDeactivateFn } from '@angular/router';

/** UI protection only. Never grants access or decides whether a server operation committed. */
@Injectable({ providedIn: 'root' })
export class UnsavedChanges {
    active: EditBoundaryDirective | null = null;
    canLeave(): boolean | Promise<boolean> {
        return this.active?.canLeave() ?? true;
    }
}
export const protectEdits: CanDeactivateFn<unknown> = () => inject(UnsavedChanges).canLeave();
/** Continue synchronously for clean forms; resume the same UI action only after explicit discard. */
export function allowEditLeave(boundary: EditBoundaryDirective | undefined, resume: () => void): boolean {
    const decision = boundary?.canLeave() ?? true;
    if (typeof decision === 'boolean') return decision;
    void decision.then((allowed) => {
        if (allowed) resume();
    });
    return false;
}

@Directive({ selector: '[loanEditBoundary]', standalone: true, exportAs: 'loanEdits' })
export class EditBoundaryDirective implements OnDestroy {
    @Input() pending: unknown = null;
    @Output() discarded = new EventEmitter<void>();
    private groups = new Set<string>();
    private dialog: HTMLDialogElement | null = null;
    private resolveDialog: ((value: boolean) => void) | null = null;
    notice = '';
    get dirty() {
        return this.groups.size > 0;
    }
    constructor(
        private boundary: UnsavedChanges,
        private element: ElementRef<HTMLElement>,
    ) {
        boundary.active = this;
    }
    @HostListener('input', ['$event'])
    @HostListener('change', ['$event'])
    changed(event: Event) {
        const target = event.target as HTMLElement;
        const group = target.closest('[data-edit-group]')?.getAttribute('data-edit-group');
        if (group && this.element.nativeElement.contains(target)) this.groups.add(group);
    }
    saved(group?: string) {
        group ? this.groups.delete(group) : this.groups.clear();
    }
    /** Structured editors may change through row buttons rather than native input events. */
    mark(group: string) { this.groups.add(group); }
    canLeave(): boolean | Promise<boolean> {
        if (this.pending) {
            this.notice = 'نتیجه عملیات جاری باید ابتدا بازیابی شود. شناسه پیگیری را نگه دارید؛ درخواست تازه نفرستید.';
            return false;
        }
        if (!this.dirty) return true;
        if (this.dialog) return false;
        return new Promise<boolean>((resolve) => {
            const dialog = document.createElement('dialog');
            this.dialog = dialog;
            this.resolveDialog = resolve;
            dialog.className = 'loan-unsaved-dialog';
            dialog.dir = 'rtl';
            dialog.setAttribute('aria-labelledby', 'unsaved-heading');
            const heading = document.createElement('h2');
            heading.id = 'unsaved-heading';
            heading.textContent = 'تغییرات ذخیره‌نشده دارید';
            const text = document.createElement('p');
            text.textContent =
                'با خروج، ورودی محلی این فرم کنار گذاشته می‌شود. برای ذخیره یا پیگیری نتیجه، در همین صفحه بمانید.';
            const stay = document.createElement('button');
            stay.type = 'button';
            stay.textContent = 'ماندن و ادامه ویرایش';
            stay.autofocus = true;
            const leave = document.createElement('button');
            leave.type = 'button';
            leave.textContent = 'خروج بدون ذخیره';
            const finish = (allowed: boolean) => {
                if (allowed) {
                    this.groups.clear();
                    this.discarded.emit();
                }
                dialog.close();
                dialog.remove();
                this.dialog = null;
                this.resolveDialog = null;
                resolve(allowed);
            };
            stay.onclick = () => finish(false);
            leave.onclick = () => finish(true);
            dialog.addEventListener('cancel', (e) => {
                e.preventDefault();
                finish(false);
            });
            dialog.append(heading, text, stay, leave);
            document.body.append(dialog);
            dialog.showModal();
            stay.focus();
        });
    }
    @HostListener('window:beforeunload', ['$event'])
    beforeUnload(event: BeforeUnloadEvent) {
        if (this.dirty || this.pending) {
            event.preventDefault();
            event.returnValue = '';
        }
    }
    ngOnDestroy() {
        this.dialog?.remove();
        this.resolveDialog?.(false);
        if (this.boundary.active === this) this.boundary.active = null;
    }
}
