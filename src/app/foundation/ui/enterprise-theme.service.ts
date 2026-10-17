import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';

/** Visual preference only: never persists identity, grants or business state. */
@Injectable({ providedIn: 'root' })
export class EnterpriseThemeService {
    dark = false;
    constructor(@Inject(DOCUMENT) private document: Document) {
        try {
            this.dark = localStorage.getItem('loan-ui-theme') === 'dark';
        } catch {
            /* Storage is optional. */
        }
        this.apply();
    }
    toggle() {
        this.dark = !this.dark;
        this.apply();
        try {
            localStorage.setItem('loan-ui-theme', this.dark ? 'dark' : 'light');
        } catch {
            /* Keep current session preference. */
        }
    }
    private apply() {
        this.document.documentElement.dataset['loanTheme'] = this.dark ? 'dark' : 'light';
        this.document.documentElement.dir = 'rtl';
        this.document.documentElement.lang = 'fa';
        const link = this.document.getElementById('theme-css');
        if (link)
            link.setAttribute(
                'href',
                `assets/layout/styles/theme/${this.dark ? 'lara-dark-indigo' : 'lara-light-indigo'}/theme.css`,
            );
    }
}
