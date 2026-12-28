import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { LayoutService } from '../../layout/service/app.layout.service';
import { AVAILABLE_THEMES } from '../../layout/service/available-themes';

/** Visual preference only: never persists identity, grants or business state. */
@Injectable({ providedIn: 'root' })
export class EnterpriseThemeService {
    dark = false;
    constructor(@Inject(DOCUMENT) private document: Document, private layout: LayoutService) {
        try {
            this.dark = localStorage.getItem('loan-ui-theme') === 'dark';
            const saved=JSON.parse(localStorage.getItem('theme') || 'null');
            if(saved && AVAILABLE_THEMES.includes(saved.theme)) {
                const migratedTheme = saved.theme === 'lara-light-indigo'
                    ? 'lara-light-teal'
                    : saved.theme === 'lara-dark-indigo'
                    ? 'lara-dark-teal'
                    : saved.theme;
                this.layout.config.theme=migratedTheme;
                this.dark=saved.colorScheme === 'dark';
            } else this.layout.config.theme=this.dark?'lara-dark-teal':'lara-light-teal';
        } catch {
            /* Storage is optional. */
        }
        this.apply();
    }
    toggle() {
        this.dark = !this.dark;
        const candidate=this.layout.config.theme.replace(this.dark?'-light-':'-dark-',this.dark?'-dark-':'-light-');
        this.layout.config.theme=AVAILABLE_THEMES.includes(candidate as any)?candidate:this.dark?'lara-dark-teal':'lara-light-teal';
        this.apply();
        try {
            localStorage.setItem('loan-ui-theme', this.dark ? 'dark' : 'light');
        } catch {
            /* Keep current session preference. */
        }
    }
    select(theme: string, scheme: string) {
        if (!AVAILABLE_THEMES.includes(theme as any) || !['light', 'dark'].includes(scheme)) return;
        this.layout.config.theme=theme;this.dark=scheme==='dark';this.apply();
    }
    private apply() {
        this.layout.config.colorScheme=this.dark?'dark':'light';
        try { localStorage.setItem('theme', JSON.stringify({theme:this.layout.config.theme,colorScheme:this.layout.config.colorScheme})); } catch {}
        this.document.documentElement.dataset['loanTheme'] = this.dark ? 'dark' : 'light';
        this.document.documentElement.dir = 'rtl';
        this.document.documentElement.lang = 'fa';
        const link = this.document.getElementById('theme-css');
        if (link)
            link.setAttribute(
                'href',
                `assets/layout/styles/theme/${this.layout.config.theme}/theme.css`,
            );
        this.layout.onConfigUpdate();
    }
}
