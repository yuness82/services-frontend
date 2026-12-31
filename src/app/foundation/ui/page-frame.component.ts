import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { PanelModule } from 'primeng/panel';
import { ProgressBarModule } from 'primeng/progressbar';
@Component({
    selector: 'loan-page-frame',
    standalone: true,
    imports: [CommonModule, PanelModule, ProgressBarModule],
    template: `<section class="enterprise-page" dir="rtl" [attr.aria-busy]="loading">
        <div class="ep-shell">
            <header class="ep-hero">
                <div class="ep-hero__body">
                    <span class="ep-eyebrow">
                        <span class="ep-eyebrow__dot" aria-hidden="true"></span>
                        {{ eyebrow }}
                    </span>
                    <h1 class="ep-hero__title">{{ title }}</h1>
                    <p *ngIf="description" class="ep-hero__desc">{{ description }}</p>
                </div>
                <div class="ep-hero__badge" aria-hidden="true">
                    <i [class]="icon"></i>
                </div>
            </header>

            <div class="ep-body">
                <div *ngIf="loading" class="ep-loading" role="status" aria-live="polite">
                    <div class="ep-loading__row">
                        <i class="pi pi-spin pi-spinner" aria-hidden="true"></i>
                        <span>در حال دریافت اطلاعات…</span>
                    </div>
                    <p-progressBar mode="indeterminate" [style]="{ height: '3px' }"></p-progressBar>
                </div>

                <div *ngIf="error" class="ep-feedback ep-feedback--error" role="alert">
                    <span class="ep-feedback__icon" aria-hidden="true">
                        <i class="pi pi-exclamation-circle"></i>
                    </span>
                    <div class="ep-feedback__content">
                        <strong>امکان تکمیل درخواست وجود ندارد</strong>
                        <p>{{ error }}</p>
                        <small>اطلاعات واردشده را حفظ کنید؛ نتیجه نامشخص را پیش از ثبت دوباره بازیابی کنید.</small>
                    </div>
                </div>

                <div *ngIf="empty && !loading && !error" class="ep-empty">
                    <span class="ep-empty__icon" aria-hidden="true">
                        <i class="pi pi-inbox"></i>
                    </span>
                    <p>اطلاعاتی برای نمایش وجود ندارد.</p>
                </div>

                <div class="page-content"><ng-content></ng-content></div>
            </div>
        </div>
    </section>`,
    styles: [
        `
            :host {
                display: block;
                min-width: 0;
            }

            .ep-shell {
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 18px;
                overflow: hidden;
                box-shadow: 0 10px 30px -18px rgba(15, 23, 42, 0.22), 0 2px 6px rgba(15, 23, 42, 0.04);
            }

            .ep-hero {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 1.5rem;
                padding: 1.55rem 1.85rem;
                overflow: hidden;
                background: linear-gradient(135deg, #0d363b 0%, #144e55 48%, #0f766e 100%);
                color: #ffffff;
                border-bottom: 1px solid rgba(255, 255, 255, 0.14);
            }

            .ep-hero::before {
                content: '';
                position: absolute;
                inset-inline-start: -4.5rem;
                inset-block-end: -5.5rem;
                width: 16rem;
                height: 16rem;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(94, 234, 212, 0.22) 0%, rgba(94, 234, 212, 0) 70%);
                pointer-events: none;
            }

            .ep-hero::after {
                content: '';
                position: absolute;
                inset-inline-end: 6rem;
                inset-block-start: -6rem;
                width: 18rem;
                height: 18rem;
                border-radius: 50%;
                background: radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 68%);
                pointer-events: none;
            }

            .ep-hero__body {
                position: relative;
                z-index: 1;
                display: flex;
                flex-direction: column;
                gap: 0.48rem;
                min-width: 0;
            }

            .ep-eyebrow {
                display: inline-flex;
                align-items: center;
                gap: 0.45rem;
                align-self: flex-start;
                padding: 0.22rem 0.72rem;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.13);
                border: 1px solid rgba(255, 255, 255, 0.22);
                color: #ccfbf1;
                font-size: 0.73rem;
                font-weight: 700;
                letter-spacing: 0.01em;
                backdrop-filter: blur(6px);
            }

            .ep-eyebrow__dot {
                width: 0.45rem;
                height: 0.45rem;
                border-radius: 50%;
                background: #5eead4;
                box-shadow: 0 0 0 3px rgba(94, 234, 212, 0.24);
            }

            .ep-hero__title {
                margin: 0;
                color: #ffffff;
                font-size: 1.42rem;
                font-weight: 800;
                line-height: 1.4;
                text-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
            }

            .ep-hero__desc {
                margin: 0;
                max-width: 56rem;
                color: rgba(240, 253, 250, 0.88);
                font-size: 0.88rem;
                font-weight: 400;
                line-height: 1.65;
            }

            .ep-hero__badge {
                position: relative;
                z-index: 1;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                flex: 0 0 3.75rem;
                width: 3.75rem;
                height: 3.75rem;
                border-radius: 16px;
                background: rgba(255, 255, 255, 0.12);
                border: 1px solid rgba(255, 255, 255, 0.24);
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 8px 18px -10px rgba(0, 0, 0, 0.35);
                backdrop-filter: blur(8px);
                color: #ccfbf1;
            }

            .ep-hero__badge i {
                font-size: 1.55rem;
            }

            .ep-body {
                padding: 1.25rem 1.4rem 1.4rem;
                background: #fbfdfe;
            }

            .ep-loading {
                display: flex;
                flex-direction: column;
                gap: 0.55rem;
                margin-bottom: 1rem;
                padding: 0.8rem 1rem;
                border-radius: 12px;
                background: #f0fdfa;
                border: 1px solid #ccfbf1;
                color: #0f766e;
                font-size: 0.85rem;
                font-weight: 600;
            }

            .ep-loading__row {
                display: inline-flex;
                align-items: center;
                gap: 0.5rem;
            }

            .ep-feedback {
                display: flex;
                align-items: flex-start;
                gap: 0.75rem;
                margin-bottom: 1rem;
                padding: 0.9rem 1.1rem;
                border-radius: 12px;
            }

            .ep-feedback--error {
                background: #fef2f2;
                border: 1px solid #fecaca;
                border-inline-start: 4px solid #dc2626;
                color: #991b1b;
            }

            .ep-feedback__icon {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 2rem;
                height: 2rem;
                flex: 0 0 2rem;
                border-radius: 10px;
                background: rgba(220, 38, 38, 0.12);
                color: #dc2626;
            }

            .ep-feedback__content strong {
                display: block;
                font-size: 0.9rem;
                margin-bottom: 0.2rem;
            }

            .ep-feedback__content p {
                margin: 0 0 0.25rem;
                font-size: 0.85rem;
                line-height: 1.55;
            }

            .ep-feedback__content small {
                color: #7f1d1d;
                opacity: 0.85;
                font-size: 0.77rem;
            }

            .ep-empty {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 0.65rem;
                padding: 2.5rem 1rem;
                margin-bottom: 1rem;
                border-radius: 14px;
                border: 1px dashed #cbd5e1;
                background: #f8fafc;
                color: #64748b;
            }

            .ep-empty__icon {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 3rem;
                height: 3rem;
                border-radius: 50%;
                background: #e2e8f0;
                color: #475569;
                font-size: 1.25rem;
            }

            .ep-empty p {
                margin: 0;
                font-size: 0.9rem;
                font-weight: 600;
            }

            @media (max-width: 768px) {
                .ep-hero {
                    padding: 1.2rem 1.15rem;
                }

                .ep-hero__title {
                    font-size: 1.18rem;
                }

                .ep-hero__badge {
                    display: none;
                }

                .ep-body {
                    padding: 1rem;
                }
            }
        `,
    ],
})
export class PageFrameComponent {
    @Input() title = '';
    @Input() description = '';
    @Input() eyebrow = 'سامانه جامع خدمات رفاهی';
    @Input() icon = 'pi pi-th-large';
    @Input() loading = false;
    @Input() empty = false;
    @Input() error = '';
}
