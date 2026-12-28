import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { AccountingBudgetClient } from '../accounting-budget/accounting-budget.client';

@Component({
    selector: 'aja-account-heading-activity',
    standalone: true,
    imports: [CommonModule],
    template: `
        <div class="ah-activity-strip" dir="rtl" *ngIf="totals">
            <div class="ah-activity-header">
                <i class="pi pi-info-circle"></i>
                <span>خلاصه عملکرد مالی واقعی این سرفصل (محاسبه‌شده از دفتر کل تراکنش‌ها — بدون بودجه دستی)</span>
            </div>
            <div class="ah-activity-cards">
                <div class="ah-stat">
                    <span class="ah-stat-label">تعداد تراکنش‌ها</span>
                    <strong class="ah-stat-value">{{ fmt(totals.transactionCount) }}</strong>
                </div>
                <div class="ah-stat">
                    <span class="ah-stat-label">تعداد وام مرتبط</span>
                    <strong class="ah-stat-value">{{ fmt(totals.loanCount) }}</strong>
                </div>
                <div class="ah-stat" *ngIf="accountTypeId === 50107">
                    <span class="ah-stat-label">کل تسهیلات پرداختی</span>
                    <strong class="ah-stat-value">{{ fmt(totals.totalDisbursed) }} ریال</strong>
                </div>
                <div class="ah-stat" *ngIf="accountTypeId === 50109">
                    <span class="ah-stat-label">کل اصل وصول‌شده</span>
                    <strong class="ah-stat-value">{{ fmt(totals.principalCollected) }} ریال</strong>
                </div>
                <div class="ah-stat" *ngIf="accountTypeId === 50108">
                    <span class="ah-stat-label">کل سود/درآمد ثبت‌شده</span>
                    <strong class="ah-stat-value">{{ fmt(totals.interestCollected) }} ریال</strong>
                </div>
                <div class="ah-stat" *ngIf="accountTypeId === 50110">
                    <span class="ah-stat-label">کل بیمه وصول‌شده</span>
                    <strong class="ah-stat-value">{{ fmt(totals.insuranceCollected) }} ریال</strong>
                </div>
                <div class="ah-stat">
                    <span class="ah-stat-label">مانده حسابداری فعلی</span>
                    <strong class="ah-stat-value">{{ fmt(totals.actualBalance) }} ریال</strong>
                </div>
            </div>
        </div>
    `,
    styles: [
        `
            .ah-activity-strip {
                margin-bottom: 1rem;
                padding: 0.85rem 1rem;
                border-radius: 0.75rem;
                border: 1px solid #cbd5e1;
                background: linear-gradient(135deg, #f8fafc 0%, #f0fdfa 100%);
            }
            .ah-activity-header {
                display: flex;
                align-items: center;
                gap: 0.45rem;
                font-size: 0.82rem;
                font-weight: 600;
                color: #0f2d4a;
                margin-bottom: 0.65rem;
            }
            .ah-activity-cards {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
                gap: 0.65rem;
            }
            .ah-stat {
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 0.55rem;
                padding: 0.55rem 0.75rem;
                display: flex;
                flex-direction: column;
                gap: 0.2rem;
            }
            .ah-stat-label {
                font-size: 0.75rem;
                color: #64748b;
            }
            .ah-stat-value {
                font-size: 0.92rem;
                color: #0f172a;
            }
        `,
    ],
})
export class AccountHeadingActivityComponent implements OnInit, OnChanges {
    @Input() accountTypeId!: number;
    totals: any = null;
    private readonly nf = new Intl.NumberFormat('fa-IR');

    constructor(private readonly client: AccountingBudgetClient) {}

    ngOnInit(): void {
        this.load();
    }

    ngOnChanges(): void {
        this.load();
    }

    fmt(v: unknown): string {
        return this.nf.format(Number(v ?? 0));
    }

    private load(): void {
        if (!this.accountTypeId) return;
        this.client.getAccountHeadingActivity({ accountTypeId: String(this.accountTypeId) }).subscribe({
            next: (res) => (this.totals = res?.totals ?? null),
            error: () => (this.totals = null),
        });
    }
}
