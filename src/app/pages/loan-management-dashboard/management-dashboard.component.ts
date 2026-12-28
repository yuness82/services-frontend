import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PersianTimestampPipe, jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { ManagementDashboardClient, ManagementDashboardFilter } from './management-dashboard.client';

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        ChartModule,
        ProgressBarModule,
        SkeletonModule,
        ReferenceUiModule,
        PageFrameComponent,
        JalaliDateInputComponent,
        PersianTimestampPipe,
    ],
    templateUrl: './management-dashboard.component.html',
    styleUrls: [
        '../../foundation/ui/admin-workspace.scss',
        './management-dashboard.component.scss',
    ],
})
export class ManagementDashboardComponent implements OnInit {
    loading = true;
    error = '';
    data: any = null;

    filter: ManagementDashboardFilter = {
        dateFrom: '',
        dateTo: '',
        loanTypeId: '',
        periodId: '',
        status: '',
        organId: '',
    };

    financialTrendData: any = null;
    financialTrendOptions: any = null;
    appStatusChartData: any = null;
    appStatusChartOptions: any = null;
    workflowFunnelData: any = null;
    workflowFunnelOptions: any = null;
    loanTypeChartData: any = null;
    loanTypeChartOptions: any = null;
    scoreHistogramData: any = null;
    scoreHistogramOptions: any = null;
    scoringParamData: any = null;
    scoringParamOptions: any = null;
    eligibilityDonutData: any = null;
    eligibilityDonutOptions: any = null;

    private readonly numFmt = new Intl.NumberFormat('fa-IR');

    constructor(
        private readonly client: ManagementDashboardClient,
        private readonly router: Router,
    ) {}

    ngOnInit(): void {
        this.load();
    }

    load(): void {
        this.loading = true;
        this.error = '';
        this.client.getOverview(this.filter).subscribe({
            next: (res) => {
                this.data = res;
                this.loading = false;
                this.buildCharts();
            },
            error: (err) => {
                this.loading = false;
                this.error = apiErrorMessages(err).join(' ') || 'خطا در دریافت اطلاعات داشبورد مدیریتی.';
            },
        });
    }

    onDateFilterChange(field: 'dateFrom' | 'dateTo', value: string): void {
        const next = value ?? '';
        if (this.filter[field] === next) return;
        this.filter[field] = next;
        if (!next || /^\d{4}-\d{2}-\d{2}$/.test(next)) {
            this.load();
        }
    }

    resetFilters(): void {
        this.filter = {
            dateFrom: '',
            dateTo: '',
            loanTypeId: '',
            periodId: '',
            status: '',
            organId: '',
        };
        this.load();
    }

    go(route: string): void {
        if (!route) return;
        void this.router.navigateByUrl(route);
    }

    fmt(val: number | string | null | undefined): string {
        if (val === null || val === undefined || val === '') return '۰';
        const n = Number(val);
        return Number.isFinite(n) ? this.numFmt.format(Math.round(n)) : String(val);
    }

    jalali(v?: string | null): string {
        if (!v) return '—';
        return jalaliDateOnly(v);
    }

    private buildCharts(): void {
        if (!this.data) return;
        this.buildFinancialTrend();
        this.buildAppStatus();
        this.buildWorkflowFunnel();
        this.buildLoanTypeChart();
        this.buildScoreHistogram();
        this.buildScoringParams();
        this.buildEligibilityDonut();
    }

    private buildFinancialTrend(): void {
        const series: any[] = this.data?.financialAnalytics?.monthlyFinancialSeries || [];
        if (!series.length) {
            this.financialTrendData = null;
            return;
        }
        const recent = series.slice(-18);
        this.financialTrendData = {
            labels: recent.map((s) => this.jalali(`${s.month}-01`).slice(0, 7)),
            datasets: [
                {
                    label: 'تسهیلات پرداخت‌شده',
                    data: recent.map((s) => s.disbursedAmount),
                    borderColor: '#0f2d4a',
                    backgroundColor: 'rgba(15, 45, 74, 0.12)',
                    fill: true,
                    tension: 0.35,
                },
                {
                    label: 'اقساط وصول‌شده',
                    data: recent.map((s) => s.repaidAmount),
                    borderColor: '#0d9488',
                    backgroundColor: 'rgba(13, 148, 136, 0.14)',
                    fill: true,
                    tension: 0.35,
                },
                {
                    label: 'اقساط سررسید',
                    data: recent.map((s) => s.dueAmount),
                    borderColor: '#2563eb',
                    borderDash: [5, 4],
                    fill: false,
                    tension: 0.3,
                },
                {
                    label: 'معوقات',
                    data: recent.map((s) => s.overdueAmount),
                    borderColor: '#dc2626',
                    fill: false,
                    tension: 0.3,
                },
            ],
        };
        this.financialTrendOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', rtl: true } },
            scales: { y: { beginAtZero: true } },
        };
    }

    private buildAppStatus(): void {
        const rows: any[] = (this.data?.applicationAnalytics?.byStatus || []).filter((x: any) => x.count > 0);
        if (!rows.length) {
            this.appStatusChartData = null;
            return;
        }
        this.appStatusChartData = {
            labels: rows.map((r) => r.label),
            datasets: [
                {
                    data: rows.map((r) => r.count),
                    backgroundColor: ['#64748b', '#2563eb', '#d97706', '#16a34a', '#dc2626', '#0d9488'],
                    borderWidth: 2,
                    borderColor: '#ffffff',
                },
            ],
        };
        this.appStatusChartOptions = {
            cutout: '64%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', rtl: true } },
        };
    }

    private buildWorkflowFunnel(): void {
        const funnel: any[] = this.data?.applicationAnalytics?.workflowFunnel || [];
        if (!funnel.length) {
            this.workflowFunnelData = null;
            return;
        }
        this.workflowFunnelData = {
            labels: funnel.map((f) => f.stage),
            datasets: [
                {
                    label: 'تعداد پرونده',
                    data: funnel.map((f) => f.count),
                    backgroundColor: ['#1e3a8a', '#2563eb', '#0d9488', '#16a34a'],
                    borderRadius: 6,
                },
            ],
        };
        this.workflowFunnelOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true } },
        };
    }

    private buildLoanTypeChart(): void {
        const types: any[] = this.data?.financialAnalytics?.distributionByLoanType || [];
        if (!types.length) {
            this.loanTypeChartData = null;
            return;
        }
        this.loanTypeChartData = {
            labels: types.map((t) => t.loanTypeTitle),
            datasets: [
                {
                    label: 'مبلغ درخواستی (ریال)',
                    data: types.map((t) => t.requestedAmount),
                    backgroundColor: '#2563eb',
                    borderRadius: 6,
                },
                {
                    label: 'مبلغ مصوب (ریال)',
                    data: types.map((t) => t.approvedAmount),
                    backgroundColor: '#0d9488',
                    borderRadius: 6,
                },
            ],
        };
        this.loanTypeChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', rtl: true } },
            scales: { y: { beginAtZero: true } },
        };
    }

    private buildScoreHistogram(): void {
        const hist: any[] = this.data?.scoringAnalytics?.scoreHistogram || [];
        if (!hist.length) {
            this.scoreHistogramData = null;
            return;
        }
        this.scoreHistogramData = {
            labels: hist.map((h) => `بازه ${h.bucket}`),
            datasets: [
                {
                    label: 'تعداد متقاضیان',
                    data: hist.map((h) => h.count),
                    backgroundColor: '#0f2d4a',
                    borderRadius: 6,
                },
            ],
        };
        this.scoreHistogramOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } },
        };
    }

    private buildScoringParams(): void {
        const params: any[] = this.data?.scoringAnalytics?.parameterContributions || [];
        if (!params.length) {
            this.scoringParamData = null;
            return;
        }
        this.scoringParamData = {
            labels: params.map((p) => p.variableTitle),
            datasets: [
                {
                    label: 'میانگین امتیاز وزنی',
                    data: params.map((p) => p.avgWeightedScore),
                    backgroundColor: '#0d9488',
                    borderRadius: 6,
                },
            ],
        };
        this.scoringParamOptions = {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true } },
        };
    }

    private buildEligibilityDonut(): void {
        const sc = this.data?.scoringAnalytics;
        if (!sc || (!sc.eligibleCount && !sc.ineligibleCount)) {
            this.eligibilityDonutData = null;
            return;
        }
        this.eligibilityDonutData = {
            labels: ['واجد شرایط', 'غیرواجد شرایط'],
            datasets: [
                {
                    data: [sc.eligibleCount || 0, sc.ineligibleCount || 0],
                    backgroundColor: ['#16a34a', '#dc2626'],
                    borderWidth: 2,
                    borderColor: '#ffffff',
                },
            ],
        };
        this.eligibilityDonutOptions = {
            cutout: '65%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', rtl: true } },
        };
    }
}
