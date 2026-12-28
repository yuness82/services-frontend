import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { PanelModule } from 'primeng/panel';
import { ProgressBarModule } from 'primeng/progressbar';
@Component({
    selector: 'loan-page-frame',
    standalone: true,
    imports: [CommonModule, PanelModule, ProgressBarModule],
    template: `<section class="enterprise-page" dir="rtl" [attr.aria-busy]="loading">
        <p-panel><ng-template pTemplate="header"><header class="page-heading">
            <span class="eyebrow">سامانه جامع خدمات رفاهی</span>
            <h1>{{ title }}</h1>
            <p *ngIf="description">{{ description }}</p>
        </header></ng-template>
        <div *ngIf="loading" class="loading-state" role="status" aria-live="polite">
            <i class="pi pi-spin pi-spinner" aria-hidden="true"></i> در حال دریافت اطلاعات…
            <p-progressBar mode="indeterminate" [style]="{height:'3px'}"></p-progressBar>
        </div>
        <div *ngIf="error" class="feedback feedback-error" role="alert">
            <i class="pi pi-exclamation-circle" aria-hidden="true"></i>
            <div>
                <strong>امکان تکمیل درخواست وجود ندارد</strong>
                <p>{{ error }}</p>
                <small>اطلاعات واردشده را حفظ کنید؛ نتیجه نامشخص را پیش از ثبت دوباره بازیابی کنید.</small>
            </div>
        </div>
        <div *ngIf="empty && !loading && !error" class="empty-state">
            <i class="pi pi-inbox" aria-hidden="true"></i>
            <p>اطلاعاتی برای نمایش وجود ندارد.</p>
        </div>
        <div class="page-content"><ng-content></ng-content></div>
    </p-panel></section>`,
    styles: [
        `
            :host {
                display: block;
                min-width: 0;
            }
        `,
    ],
})
export class PageFrameComponent {
    @Input() title = '';
    @Input() description = '';
    @Input() loading = false;
    @Input() empty = false;
    @Input() error = '';
}
