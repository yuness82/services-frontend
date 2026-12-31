import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BudgetNavTab {
    key: string;
    label: string;
    icon: string;
    route: string;
    group: 'funding' | 'accounting';
    tabIndex: number;
}

export const BUDGET_NAV_TABS: BudgetNavTab[] = [
    { key: 'overview', label: 'منابع تأمین مالی', icon: 'pi pi-building', route: '/loan/accounting-budget/funding/overview', group: 'funding', tabIndex: 0 },
    { key: 'contracts', label: 'تسهیلات اعتباری بانکی', icon: 'pi pi-file', route: '/loan/accounting-budget/funding/contracts', group: 'funding', tabIndex: 1 },
    { key: 'deputies', label: 'عملکرد معاونت‌ها', icon: 'pi pi-sitemap', route: '/loan/accounting-budget/funding/deputies', group: 'funding', tabIndex: 2 },
    { key: 'allocations', label: 'تخصیص منابع', icon: 'pi pi-share-alt', route: '/loan/accounting-budget/funding/allocations', group: 'funding', tabIndex: 3 },
    { key: 'unit-dashboard', label: 'توزیع و داشبورد واحد', icon: 'pi pi-sliders-h', route: '/loan/accounting-budget/funding/unit-dashboard', group: 'funding', tabIndex: 6 },
    { key: 'hierarchy', label: 'درخت تخصیص‌ها', icon: 'pi pi-sitemap', route: '/loan/accounting-budget/funding/hierarchy', group: 'funding', tabIndex: 7 },
    { key: 'tracking', label: 'ردیابی پرداخت وام', icon: 'pi pi-link', route: '/loan/accounting-budget/funding/tracking', group: 'funding', tabIndex: 4 },
    { key: 'balances', label: 'عملکرد سرفصل‌ها', icon: 'pi pi-chart-bar', route: '/loan/accounting-budget/balances', group: 'accounting', tabIndex: 0 },
    { key: 'ledger', label: 'دفتر کل تراکنش‌ها', icon: 'pi pi-list', route: '/loan/accounting-budget/ledger', group: 'accounting', tabIndex: 1 },
    { key: 'fiscal-years', label: 'مدیریت سال مالی', icon: 'pi pi-calendar', route: '/loan/accounting-budget/fiscal-years', group: 'accounting', tabIndex: 2 },
    { key: 'reports', label: 'گزارش‌های تطبیق مالی', icon: 'pi pi-file-excel', route: '/loan/accounting-budget/reports', group: 'accounting', tabIndex: 3 },
];

export const REPORT_COLUMN_LABELS: Record<string, string> = {
    id: 'شناسه',
    code: 'کد',
    title: 'عنوان',
    status: 'وضعیت',
    accountHeadingId: 'شناسه سرفصل',
    accountTypeId: 'کد نوع سرفصل',
    accountTypeName: 'نوع سرفصل',
    accountCode: 'کد حساب',
    accountCodeName: 'عنوان سرفصل حسابداری',
    loanTypeId: 'کد نوع وام',
    loanTypeName: 'نوع وام',
    personalNo: 'شماره پرسنلی',
    accountYear: 'سال سرفصل',
    openingBalance: 'مانده افتتاحیه',
    totalDisbursed: 'کل تسهیلات پرداختی',
    totalRepaid: 'کل بازپرداخت وصول‌شده',
    principalCollected: 'وصول اصل وام',
    interestCollected: 'وصول سود و کارمزد',
    insuranceCollected: 'وصول بیمه',
    totalDebit: 'جمع بدهکار',
    totalCredit: 'جمع بستانکار',
    actualBalance: 'مانده حسابداری',
    loanReceivables: 'مطالبات باز',
    transactionCount: 'تعداد تراکنش',
    loanCount: 'تعداد وام',
    personnelCount: 'تعداد افراد',
    totalBudget: 'کل ظرفیت مصوب',
    fiscalYearId: 'شناسه سال مالی',
    fiscalYearCode: 'کد سال مالی',
    fiscalYearTitle: 'سال مالی',
    fundingSourceId: 'شناسه منبع مالی',
    fundingSourceTitle: 'منبع تأمین مالی',
    disbursementFundingId: 'شناسه تخصیص پرداخت',
    sourceCategory: 'دسته منبع مالی',
    bankId: 'کد بانک',
    bankName: 'بانک',
    deputyOrganId: 'کد معاونت',
    deputyOrganTitle: 'معاونت',
    responsibleOrganId: 'کد واحد مسئول',
    responsibleOrganTitle: 'واحد مسئول',
    responsibleManager: 'مدیر مسئول',
    contractNumber: 'شماره قرارداد',
    contractDate: 'تاریخ قرارداد',
    approvalDate: 'تاریخ تصویب',
    startDate: 'تاریخ شروع',
    expirationDate: 'تاریخ انقضا',
    agreedAmount: 'سقف مصوب / قراردادی',
    receivedAmount: 'مبلغ دریافت‌شده واقعی',
    committedAmount: 'تعهدات باز',
    allocatedAmount: 'مبلغ تخصیص‌یافته',
    utilizedAmount: 'مبلغ مصرف‌شده',
    remainingAvailable: 'مانده قابل استفاده',
    unallocatedAvailable: 'مانده تخصیص‌نیافته',
    remainingContractual: 'باقیمانده دریافت‌نشده قرارداد',
    interestRate: 'نرخ سود (٪)',
    requireReceiptBeforeAllocation: 'الزام دریافت وجه قبل از تخصیص',
    approvalStatus: 'وضعیت تصویب',
    operationalStatus: 'وضعیت عملیاتی',
    isExpired: 'منقضی‌شده',
    utilizationPercent: 'درصد بهره‌برداری',
    count: 'تعداد',
    loanRequestId: 'شماره درخواست وام',
    loanPaymentId: 'شماره پرداخت وام',
    installmentId: 'شماره قسط',
    repaymentId: 'شماره بازپرداخت',
    disbursementDate: 'تاریخ پرداخت',
    transactionDate: 'تاریخ تراکنش',
    transactionType: 'نوع تراکنش',
    direction: 'جهت سند',
    amount: 'مبلغ (ریال)',
    description: 'شرح',
    postingStatus: 'وضعیت سند',
    isReversed: 'برگشت‌خورده',
    sourceWorkflow: 'منشأ عملیات',
    createdBy: 'ثبت‌کننده',
    approvedBy: 'تأییدکننده',
    createdAt: 'زمان ثبت',
};

const HIDDEN_REPORT_KEYS = new Set([
    'id',
    'idempotencyKey',
    'reversedEntryId',
    'fiscalYearId',
    'accountHeadingId',
    'accountTypeId',
    'loanTypeId',
    'fundingSourceId',
    'disbursementFundingId',
    'bankId',
    'deputyOrganId',
    'responsibleOrganId',
    'eligibleLoanTypeIds',
]);

export function reportColumnKeys(rows: any[]): string[] {
    if (!rows?.length) return [];
    return Object.keys(rows[0]).filter((k) => !HIDDEN_REPORT_KEYS.has(k));
}

export function reportColumnLabel(key: string): string {
    return REPORT_COLUMN_LABELS[key] ?? key;
}

const REPORT_VALUE_LABELS: Record<string, string> = {
    open: 'باز',
    closed: 'بسته',
    locked: 'قفل',
    approved: 'مصوب',
    pending: 'در انتظار تأیید',
    draft: 'پیش‌نویس',
    rejected: 'ردشده',
    active: 'فعال',
    suspended: 'معلق',
    expired: 'منقضی',
    posted: 'قطعی‌شده',
    reversed: 'برگشت‌خورده',
    DEBIT: 'بدهکار',
    CREDIT: 'بستانکار',
    ANNUAL_ORG_BUDGET: 'بودجه مصوب سالانه سازمان',
    ADDITIONAL_BANK_FACILITY: 'تسهیلات اعتباری بانکی',
    OTHER_AUTHORIZED: 'سایر منابع مجاز',
    LOAN_DISBURSEMENT: 'پرداخت تسهیلات',
    PRINCIPAL_REPAYMENT: 'بازپرداخت اصل وام',
    INTEREST_REPAYMENT: 'دریافت سود و کارمزد',
    INSURANCE_PAYMENT: 'پرداخت بیمه',
    INSURANCE_COLLECTION: 'وصول بیمه',
    ADJUSTMENT: 'تعدیل مالی',
    REVERSAL: 'سند برگشتی',
    OPENING_BALANCE: 'مانده افتتاحیه',
};

const faNumFmt = new Intl.NumberFormat('fa-IR');

export function formatReportCell(value: unknown): string {
    if (value === null || value === undefined || value === '') return '-';
    if (typeof value === 'boolean') return value ? 'بله' : 'خیر';
    if (typeof value === 'number') return faNumFmt.format(value);
    if (typeof value === 'string' && value in REPORT_VALUE_LABELS) return REPORT_VALUE_LABELS[value];
    return String(value);
}

@Injectable({ providedIn: 'root' })
export class AccountingBudgetClient {
    private readonly base = `${environment.apiUrl.replace(/\/$/, '')}/accounting-budget`;

    constructor(private readonly http: HttpClient) {}

    options(): Observable<{ headings: any[]; fiscalYears: any[]; loanTypes: any[] }> {
        return this.http.get<any>(`${this.base}/options`);
    }

    listFiscalYears(): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/fiscal-years`);
    }

    listFiscalYearsPaged(params: Record<string, string> = {}): Observable<{ items: any[]; total: number; page: number; limit: number }> {
        return this.http.get<any>(`${this.base}/fiscal-years-paged`, { params });
    }

    createFiscalYear(body: any): Observable<any> {
        return this.http.post(`${this.base}/fiscal-years`, body);
    }

    updatePeriodStatus(periodId: string, status: string): Observable<any> {
        return this.http.patch(`${this.base}/fiscal-periods/${periodId}/status`, { status });
    }

    closeFiscalYear(id: string, body: any): Observable<any> {
        return this.http.post(`${this.base}/fiscal-years/${id}/close`, body);
    }

    reopenFiscalYear(id: string): Observable<any> {
        return this.http.post(`${this.base}/fiscal-years/${id}/reopen`, {});
    }

    listBudgets(params: Record<string, string> = {}): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/budgets`, { params });
    }

    createBudget(body: any): Observable<any> {
        return this.http.post(`${this.base}/budgets`, body);
    }

    submitBudget(id: string): Observable<any> {
        return this.http.post(`${this.base}/budgets/${id}/submit`, {});
    }

    approveBudget(id: string, approve: boolean): Observable<any> {
        return this.http.post(`${this.base}/budgets/${id}/approve`, { approve });
    }

    listRevisions(budgetId?: string): Observable<any[]> {
        const params: Record<string, string> = budgetId ? { budgetId } : {};
        return this.http.get<any[]>(`${this.base}/revisions`, { params });
    }

    requestRevision(budgetId: string, body: any): Observable<any> {
        return this.http.post(`${this.base}/budgets/${budgetId}/revisions`, body);
    }

    approveRevision(revisionId: string, approve: boolean): Observable<any> {
        return this.http.post(`${this.base}/revisions/${revisionId}/approve`, { approve });
    }

    listLedger(params: Record<string, string> = {}): Observable<{ items: any[]; total: number; page: number; limit: number }> {
        return this.http.get<any>(`${this.base}/ledger`, { params });
    }

    postManualEntry(body: any): Observable<any> {
        return this.http.post(`${this.base}/ledger`, body);
    }

    reverseEntry(id: string, reason: string): Observable<any> {
        return this.http.post(`${this.base}/ledger/${id}/reverse`, { reason });
    }

    getBalances(params: Record<string, string> = {}): Observable<{ summary: any; heads: any[] }> {
        return this.http.get<any>(`${this.base}/balances`, { params });
    }

    getReport(type: string, params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(`${this.base}/reports/${encodeURIComponent(type)}`, { params });
    }

    fundingOptions(): Observable<{ banks: any[]; fiscalYears: any[]; loanTypes: any[]; headings: any[]; deputies?: any[]; categories?: Array<{ label: string; value: string }>; modificationTypes?: Array<{ label: string; value: string }>; currencyUnit?: string }> {
        return this.http.get<any>(`${this.base}/funding-options`);
    }

    listFundingSources(params: Record<string, string> = {}): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/funding-sources`, { params });
    }

    listFundingSourcesPaged(params: Record<string, string> = {}): Observable<{ items: any[]; total: number; page: number; limit: number }> {
        return this.http.get<any>(`${this.base}/funding-sources-paged`, { params });
    }

    listDeputiesPaged(params: Record<string, string> = {}): Observable<{ items: any[]; total: number; page: number; limit: number }> {
        return this.http.get<any>(`${this.base}/funding-deputies-paged`, { params });
    }

    createFundingSource(body: any): Observable<any> {
        return this.http.post(`${this.base}/funding-sources`, body);
    }

    approveFundingSource(id: string, approve: boolean): Observable<any> {
        return this.http.post(`${this.base}/funding-sources/${id}/approve`, { approve });
    }

    updateReceivedAmount(id: string, receivedAmount: number): Observable<any> {
        return this.http.patch(`${this.base}/funding-sources/${id}/received`, { receivedAmount });
    }

    listAllocations(fundingSourceId?: string): Observable<any[]> {
        const params: Record<string, string> = fundingSourceId ? { fundingSourceId } : {};
        return this.http.get<any[]>(`${this.base}/funding-allocations`, { params });
    }

    listAllocationsPaged(params: Record<string, string> = {}): Observable<{ items: any[]; total: number; page: number; limit: number }> {
        return this.http.get<any>(`${this.base}/funding-allocations-paged`, { params });
    }

    createAllocation(body: any): Observable<any> {
        return this.http.post(`${this.base}/funding-allocations`, body);
    }

    getUnitBudgetDashboard(params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(`${this.base}/funding-allocations/unit-dashboard`, { params });
    }

    getAllocationHierarchy(params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(`${this.base}/funding-allocations/hierarchy`, { params });
    }

    distributeAllocation(parentId: string, body: any): Observable<any> {
        return this.http.post(`${this.base}/funding-allocations/${encodeURIComponent(parentId)}/distribute`, body);
    }

    updateAllocationAmount(id: string, body: { allocatedAmount: number; reason?: string }): Observable<any> {
        return this.http.patch(`${this.base}/funding-allocations/${encodeURIComponent(id)}`, body);
    }

    cancelAllocation(id: string, reason?: string): Observable<any> {
        return this.http.post(`${this.base}/funding-allocations/${encodeURIComponent(id)}/cancel`, { reason });
    }

    getAllocationAudit(id: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/funding-allocations/${encodeURIComponent(id)}/audit`);
    }

    listDisbursementFunding(params: Record<string, string> = {}): Observable<any[]> {
        return this.http.get<any[]>(`${this.base}/disbursement-funding`, { params });
    }

    listDisbursementFundingPaged(params: Record<string, string> = {}): Observable<{ items: any[]; total: number; page: number; limit: number }> {
        return this.http.get<any>(`${this.base}/disbursement-funding-paged`, { params });
    }

    getFundingDashboard(params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(`${this.base}/funding-dashboard`, { params });
    }

    getFundingReport(type: string, params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(`${this.base}/funding-reports/${encodeURIComponent(type)}`, { params });
    }

    getAccountHeadingActivity(params: Record<string, string> = {}): Observable<{ totals: any; heads: any[] }> {
        return this.http.get<any>(`${this.base}/account-heading-activity`, { params });
    }

    listFundingRevisions(fundingSourceId?: string): Observable<any[]> {
        const params: Record<string, string> = fundingSourceId ? { fundingSourceId } : {};
        return this.http.get<any[]>(`${this.base}/funding-revisions`, { params });
    }

    createFundingRevision(fundingSourceId: string, body: any): Observable<any> {
        return this.http.post(`${this.base}/funding-sources/${fundingSourceId}/revisions`, body);
    }

    approveFundingRevision(revisionId: string, approve: boolean): Observable<any> {
        return this.http.post(`${this.base}/funding-revisions/${revisionId}/approve`, { approve });
    }

    getFundingPerformance(params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(`${this.base}/funding-performance`, { params });
    }

    getFundingDepartmentDetails(deputyKey: string, params: Record<string, string> = {}): Observable<any> {
        return this.http.get<any>(
            `${this.base}/funding-performance/department/${encodeURIComponent(deputyKey)}`,
            { params },
        );
    }

    saveFundingDeputyTarget(body: {
        fiscalYearId: string;
        deputyOrganId: number | string;
        targetAmount: number;
        notes?: string;
    }): Observable<any> {
        return this.http.post<any>(`${this.base}/funding-performance/targets`, body);
    }
}
