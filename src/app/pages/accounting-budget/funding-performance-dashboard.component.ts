import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { firstValueFrom } from 'rxjs';
import { apiErrorMessages } from '../../foundation/http/api-error';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { AccountingBudgetClient } from './accounting-budget.client';

export type MetricKey = 'received' | 'contracted' | 'allocated' | 'disbursed' | 'available';

@Component({
    selector: 'loan-funding-performance-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        ChartModule,
        DialogModule,
        DropdownModule,
        InputNumberModule,
        InputTextModule,
        TableModule,
        TooltipModule,
        JalaliDateInputComponent,
    ],
    templateUrl: './funding-performance-dashboard.component.html',
    styleUrls: ['./funding-performance-dashboard.component.scss'],
})
export class FundingPerformanceDashboardComponent implements OnInit, OnChanges, OnDestroy {
    @Input() fiscalYearId = '';

    loading = false;
    detailLoading = false;
    targetSaving = false;
    error = '';
    notice = '';

    data: any = null;
    metric: MetricKey = 'received';
    comparisonMode = false;

    targetDialogVisible = false;
    targetForm = {
        fiscalYearId: '',
        deputyOrganId: null as string | null,
        targetAmount: 0,
        notes: '',
    };

    filters = {
        fiscalYearId: '',
        deputyOrganId: '',
        bankId: '',
        loanTypeId: '',
        sourceCategory: '',
        status: 'valid',
        startDate: '',
        endDate: '',
        search: '',
        sortBy: 'rank',
        sortDir: 'asc',
    };

    readonly metricOptions: { key: MetricKey; label: string }[] = [
        { key: 'received', label: 'منابع دریافت‌شده' },
        { key: 'contracted', label: 'منابع قراردادی' },
        { key: 'allocated', label: 'منابع تخصیص‌یافته' },
        { key: 'disbursed', label: 'تسهیلات پرداخت‌شده' },
        { key: 'available', label: 'مانده منابع قابل استفاده' },
    ];

    readonly categoryOptions = [
        { label: 'همه دسته‌ها', value: '' },
        { label: 'بودجه مصوب سالانه سازمان', value: 'ANNUAL_ORG_BUDGET' },
        { label: 'تسهیلات اعتباری بانکی معاونت‌ها', value: 'ADDITIONAL_BANK_FACILITY' },
        { label: 'سایر منابع مجاز', value: 'OTHER_AUTHORIZED' },
    ];

    readonly statusOptions = [
        { label: 'منابع معتبر (غیرلغوشده)', value: 'valid' },
        { label: 'فقط فعال و معتبر', value: 'active' },
        { label: 'منقضی‌شده', value: 'expired' },
        { label: 'در انتظار تصویب', value: 'pending' },
        { label: 'لغو / ردشده', value: 'cancelled' },
        { label: 'همه وضعیت‌ها', value: 'all' },
    ];

    competitionChartData: any = null;
    competitionChartOptions: any = null;

    detailVisible = false;
    detailData: any = null;
    detailTrendChartData: any = null;
    detailTrendChartOptions: any = null;

    private searchTimer: any;

    constructor(private readonly client: AccountingBudgetClient) {
        this.initChartOptions();
    }

    ngOnInit(): void {
        if (this.fiscalYearId) {
            this.filters.fiscalYearId = this.fiscalYearId;
        }
        void this.load();
    }

    ngOnDestroy(): void {
        if (this.searchTimer) clearTimeout(this.searchTimer);
    }

    trackByMetric(_: number, opt: { key: MetricKey }): string {
        return opt.key;
    }

    trackByDept(_: number, d: any): string {
        return d?.deputyOrganId ?? d?.deputyOrganTitle ?? String(_);
    }

    trackByIndex(index: number): number {
        return index;
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['fiscalYearId'] && !changes['fiscalYearId'].firstChange) {
            this.filters.fiscalYearId = this.fiscalYearId || '';
            void this.load();
        }
    }

    private initChartOptions(): void {
        const formatVal = (v: number) => `${new Intl.NumberFormat('fa-IR').format(Math.round(v || 0))} ریال`;
        this.competitionChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    callbacks: {
                        label: (ctx: any) => `${ctx.dataset?.label ?? ''}: ${formatVal(ctx.parsed?.y)}`,
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value: number) => new Intl.NumberFormat('fa-IR', { notation: 'compact' }).format(value),
                    },
                },
            },
        };

        this.detailTrendChartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    callbacks: {
                        label: (ctx: any) => `${ctx.dataset?.label ?? ''}: ${formatVal(ctx.parsed?.y)}`,
                    },
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value: number) => new Intl.NumberFormat('fa-IR', { notation: 'compact' }).format(value),
                    },
                },
            },
        };
    }

    async load(): Promise<void> {
        this.loading = true;
        this.error = '';
        try {
            const params: Record<string, string> = { metric: this.metric };
            for (const [k, v] of Object.entries(this.filters)) {
                if (v) params[k] = String(v);
            }
            this.data = await firstValueFrom(this.client.getFundingPerformance(params));
            this.buildCompetitionChart();
        } catch (err) {
            this.error = apiErrorMessages(err as any).map((m) => m.message).join(' ');
        } finally {
            this.loading = false;
        }
    }

    selectMetric(m: MetricKey): void {
        this.metric = m;
        this.filters.sortBy = 'rank';
        this.filters.sortDir = 'asc';
        void this.load();
    }

    toggleComparison(): void {
        this.comparisonMode = !this.comparisonMode;
        this.buildCompetitionChart();
    }

    onSearchInput(): void {
        if (this.searchTimer) clearTimeout(this.searchTimer);
        this.searchTimer = setTimeout(() => void this.load(), 260);
    }

    resetFilters(): void {
        this.filters = {
            fiscalYearId: this.fiscalYearId || '',
            deputyOrganId: '',
            bankId: '',
            loanTypeId: '',
            sourceCategory: '',
            status: 'valid',
            startDate: '',
            endDate: '',
            search: '',
            sortBy: 'rank',
            sortDir: 'asc',
        };
        this.metric = 'received';
        void this.load();
    }

    sortByColumn(col: string): void {
        if (this.filters.sortBy === col) {
            this.filters.sortDir = this.filters.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
            this.filters.sortBy = col;
            this.filters.sortDir = col === 'rank' || col === 'deputyOrganTitle' ? 'asc' : 'desc';
        }
        void this.load();
    }

    private metricAmount(d: any): number {
        switch (this.metric) {
            case 'contracted':
                return Number(d.contractedAmount || 0);
            case 'allocated':
                return Number(d.allocatedAmount || 0);
            case 'disbursed':
                return Number(d.disbursedAmount || 0);
            case 'available':
                return Number(d.availableBalance || 0);
            default:
                return Number(d.receivedAmount || 0);
        }
    }

    private buildCompetitionChart(): void {
        const depts: any[] = this.data?.departments ?? [];
        if (!depts.length) {
            this.competitionChartData = null;
            return;
        }
        const sortedForChart = [...depts].sort((a, b) => this.metricAmount(b) - this.metricAmount(a));
        const labels = sortedForChart.map((d) => `#${d.rank} ${d.deputyOrganTitle}`);

        if (this.comparisonMode) {
            this.competitionChartData = {
                labels,
                datasets: [
                    {
                        label: 'منابع قراردادی (ریال)',
                        data: sortedForChart.map((d) => d.contractedAmount),
                        backgroundColor: 'rgba(148, 163, 184, 0.72)',
                        borderRadius: 6,
                    },
                    {
                        label: 'منابع دریافت‌شده واقعی (ریال)',
                        data: sortedForChart.map((d) => d.receivedAmount),
                        backgroundColor: '#0f766e',
                        borderRadius: 6,
                    },
                ],
            };
            return;
        }

        const activeLabel = this.metricOptions.find((o) => o.key === this.metric)?.label ?? 'منابع دریافت‌شده';
        const colors = sortedForChart.map((d) => {
            if (d.rank === 1) return '#d97706';
            if (d.rank === 2) return '#0f766e';
            if (d.rank === 3) return '#1d4ed8';
            return '#475569';
        });

        this.competitionChartData = {
            labels,
            datasets: [
                {
                    label: `${activeLabel} (ریال)`,
                    data: sortedForChart.map((d) => this.metricAmount(d)),
                    backgroundColor: colors,
                    borderRadius: 8,
                },
            ],
        };
    }

    async openDepartmentDetails(dept: any): Promise<void> {
        if (!dept?.deputyKey) return;
        this.detailVisible = true;
        this.detailLoading = true;
        this.detailData = null;
        this.detailTrendChartData = null;
        try {
            const params: Record<string, string> = {};
            if (this.filters.fiscalYearId) params['fiscalYearId'] = this.filters.fiscalYearId;
            this.detailData = await firstValueFrom(
                this.client.getFundingDepartmentDetails(dept.deputyKey, params),
            );
            const trend: any[] = this.detailData?.monthlyTrend ?? [];
            this.detailTrendChartData = trend.length
                ? {
                      labels: trend.map((m) => m.monthLabel),
                      datasets: [
                          {
                              label: 'منابع قراردادی',
                              data: trend.map((m) => m.contractedAmount),
                              borderColor: '#64748b',
                              backgroundColor: 'rgba(100, 116, 139, 0.15)',
                              tension: 0.3,
                              fill: true,
                          },
                          {
                              label: 'منابع دریافت‌شده واقعی',
                              data: trend.map((m) => m.receivedAmount),
                              borderColor: '#0f766e',
                              backgroundColor: 'rgba(15, 118, 110, 0.2)',
                              tension: 0.3,
                              fill: true,
                          },
                      ],
                  }
                : null;
        } catch (err) {
            this.error = apiErrorMessages(err as any).map((m) => m.message).join(' ');
            this.detailVisible = false;
        } finally {
            this.detailLoading = false;
        }
    }

    exportExcelCsv(): void {
        const depts: any[] = this.data?.departments ?? [];
        const central = this.data?.centralFunding;
        const org = this.data?.reconciliation?.organizationTotal;
        const headers = [
            'رتبه',
            'معاونت',
            'منابع قراردادی (ریال)',
            'منابع دریافت‌شده (ریال)',
            'منابع تخصیص‌یافته (ریال)',
            'تسهیلات پرداخت‌شده (ریال)',
            'مانده قابل استفاده (ریال)',
            'درصد تحقق دریافت',
            'تعداد قرارداد',
        ];
        const rows = depts.map((d) => [
            d.rank,
            d.deputyOrganTitle,
            d.contractedAmount,
            d.receivedAmount,
            d.allocatedAmount,
            d.disbursedAmount,
            d.availableBalance,
            `${d.receivedRate}%`,
            d.sourceCount,
        ]);
        if (central?.sourceCount) {
            rows.push([
                '-',
                central.deputyOrganTitle,
                central.contractedAmount,
                central.receivedAmount,
                central.allocatedAmount,
                central.disbursedAmount,
                central.availableBalance,
                `${central.receivedRate}%`,
                central.sourceCount,
            ]);
        }
        if (org) {
            rows.push([
                '-',
                'جمع کل سازمانی',
                org.contractedAmount,
                org.receivedAmount,
                org.allocatedAmount,
                org.disbursedAmount,
                org.availableBalance,
                '-',
                org.sourceCount,
            ]);
        }
        const csv =
            '\uFEFF' +
            [headers, ...rows]
                .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
                .join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `funding-performance-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    printPdf(): void {
        window.print();
    }

    openTargetDialog(dept?: any): void {
        this.notice = '';
        this.error = '';
        const fiscalYears: any[] = this.data?.filters?.fiscalYears ?? [];
        const defaultFy =
            this.filters.fiscalYearId ||
            fiscalYears.find((f) => f.isCurrent)?.id ||
            fiscalYears[0]?.id ||
            '';
        this.targetForm = {
            fiscalYearId: defaultFy,
            deputyOrganId: dept?.deputyOrganId ? String(dept.deputyOrganId) : null,
            targetAmount: dept?.targetAmount ? Number(dept.targetAmount) : 0,
            notes: '',
        };
        this.targetDialogVisible = true;
    }

    async saveTarget(): Promise<void> {
        if (!this.targetForm.fiscalYearId || !this.targetForm.deputyOrganId || !this.targetForm.targetAmount) {
            return;
        }
        this.targetSaving = true;
        this.error = '';
        try {
            const saved = await firstValueFrom(
                this.client.saveFundingDeputyTarget({
                    fiscalYearId: this.targetForm.fiscalYearId,
                    deputyOrganId: this.targetForm.deputyOrganId,
                    targetAmount: Number(this.targetForm.targetAmount),
                    notes: this.targetForm.notes || undefined,
                }),
            );
            this.targetDialogVisible = false;
            this.notice = `هدف مصوب «${saved.deputyOrganTitle}» با موفقیت ثبت شد.`;
            await this.load();
        } catch (err) {
            this.error = apiErrorMessages(err as any).map((m) => m.message).join(' ');
        } finally {
            this.targetSaving = false;
        }
    }

    formatNumber(n: unknown): string {
        return new Intl.NumberFormat('fa-IR').format(Math.round(Number(n ?? 0) || 0));
    }

    formatDate(v: string | null | undefined): string {
        return v ? jalaliDateOnly(v) : '-';
    }
}
