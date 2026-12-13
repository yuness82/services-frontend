import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { ButtonModule } from 'primeng/button';
import { DynamicFilterModule } from '../../components/dynamic-filter/dynamic-filter.module';
import { IFormStructure } from '../../components/dynamic-filter/form.type';
import { DynamicTableModule } from '../../components/table/dynamic-table.module';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { EditBoundaryDirective, allowEditLeave } from '../../foundation/ui/unsaved-changes';
import { ExactAmountPipe, PersianTimestampPipe, jalaliDateOnly } from '../../foundation/ui/persian-presentation';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { JourneyClient, JourneyView } from '../application-journey/journey.client';
import {
    CollateralClient,
    CollateralView,
    CollateralCommand,
    PropertyData,
    PropertyRecord,
    CollateralDetail,
    Readiness,
    ReferenceKind,
    ReferenceRecord,
    DocumentReference,
} from './collateral.client';
@Component({
    standalone: true,
    imports: [
        ReferenceUiModule,
        ButtonModule,
        DynamicFilterModule,
        DynamicTableModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        PageFrameComponent,
        EditBoundaryDirective,
        ExactAmountPipe,
        PersianTimestampPipe,
        JalaliDateInputComponent,
    ],
    templateUrl: './collateral.component.html',
    styleUrls: ['./collateral-workspace.scss'],
})
export class CollateralComponent implements OnInit {
    readonly viewChoices = [{value:'applicant',label:'پرونده‌های خودم'},{value:'administrator',label:'کارشناس مجاز'}];
    readonly deedChoices = [{value:'ORIGINAL',label:'اصل سند'},{value:'SUPPORTING',label:'سند پشتوانه'}];
    readonly purposeChoices = [{value:'DEED',label:'سند'},{value:'VALUATION',label:'ارزیابی'},{value:'MORTGAGE',label:'رهن'}];
    readonly feeMethodChoices = [{value:'CASH',label:'نقدی'},{value:'PAYROLL_DEDUCTION',label:'کسر ازحقوق'}];
    readonly referenceKindChoices = [{value:'notary',label:'دفترخانه'},{value:'organization',label:'سازمان ارزیابی'},
        {value:'appraiser',label:'ارزیاب'},{value:'tariff-type',label:'نوع تعرفه'},
        {value:'tariff',label:'نسخه هزینه تعرفه'},{value:'reason',label:'دلیل عدم ترهین'}];
    get appraiserChoices() { return [{value:'',label:'انتخاب کنید'},...(this.choices.appraiser ?? []).map(x=>({value:x.id,label:`${x.data.fullName} / ${x.data.code}`}))]; }
    get tariffChoices() { return [{value:'',label:'انتخاب کنید'},...(this.choices.tariff ?? []).map(x=>({value:x.id,label:`${x.data.cityRef} / ${x.data.effectiveDate} / ${x.data.fee.value} ${x.data.fee.unit}`}))]; }
    get reasonChoices() { return [{value:null,label:'انتخاب کنید'},...(this.choices.reason ?? []).map(x=>({value:x.id,label:x.data.title}))]; }
    get valuationChoices() { return [{value:'',label:'انتخاب کنید'},...(this.detail?.valuations ?? []).map(v=>({value:v.id,
        label:`${this.dateOnly(v.data.valuationDate)} — ${new ExactAmountPipe().transform(v.data.value.value)} ${v.data.value.unit}`}))]; }
    get notaryChoices() { return [{value:null,label:'نامشخص'},...(this.choices.notary ?? []).map(x=>({value:x.id,label:`دفترخانه ${x.data.code} — ${x.data.address}`}))]; }
    requestFilters: IFormStructure[] = [{ type: 'text', name: 'search', label: 'عنوان یا شماره پرونده', column: '12' }];
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    section = 'overview';
    sections = [
        { id: 'overview', label: 'خلاصه و اقدام بعدی' },
        { id: 'property', label: 'مشخصات ملک و سند' },
        { id: 'parties', label: 'مالک و طرف‌های پرونده' },
        { id: 'documents', label: 'مدارک و شواهد' },
        { id: 'valuations', label: 'ارزیابی و تاریخچه ارزش' },
        { id: 'mortgage', label: 'آماده‌سازی ترهین' },
        { id: 'readiness', label: 'پیش‌نیازها و موانع' },
        { id: 'history', label: 'تاریخچه ملک' },
    ];
    search = '';
    offset = 0;
    hasMoreApplications = false;
    conflicted = false;
    serverConflict: CollateralDetail | null = null;
    private pendingGroup = '';
    private context = 0;
    private readSequence = 0;
    private choiceSequence = 0;
    private resetEntryForms() {
        this.valuation = {
            appraiserId: '',
            valuationDate: '',
            tariffId: '',
            value: { value: '', unit: '' },
            feeMethod: 'CASH',
            feeEvidence: null,
            notes: '',
            mortgageable: true,
            reasonId: null,
            documents: [],
        };
        this.mortgage = {
            valuationId: '',
            mortgageDate: '',
            agreementReference: '',
            permitReference: '',
            notaryId: null,
            notes: '',
            documents: [],
        };
        this.document = { itemId: '', versionId: '', purpose: 'DEED' };
    }
    dateOnly(value: string | undefined) {
        return value ? jalaliDateOnly(value) : 'تاریخ در پاسخ موجود نیست';
    }
    shortId(value: string) {
        return value.slice(0, 8);
    }
    applicationTitle(item: JourneyView) {
        return this.loanTypeTitles[item.loanTypeRef] || 'درخواست وام';
    }
    get filteredItems() {
        return this.items.filter((x) => (this.applicationTitle(x) + ' ' + x.id).includes(this.search));
    }
    get sectionTitle() {
        return this.sections.find((x) => x.id === this.section)?.label || 'بخش ناشناخته';
    }
    get selectedTariff() {
        return this.choices.tariff?.find((x) => x.id === this.valuation.tariffId);
    }
    get nextAction() {
        if (!this.propertyId) return 'کارشناس یا متقاضی مجاز: مشخصات اولیه ملک را ثبت کنید.';
        if (!this.detail) return 'دریافت جزئیات ملک لازم است؛ نبود اطلاعات به معنی تکمیل نیست.';
        if (!this.detail.valuations.length) return 'کارشناس مجاز: نتیجه ارزیابی را همراه تعرفه مشخص ثبت کنید.';
        return 'کارشناس مجاز: پیش‌نیازها و شواهد را بررسی کنید؛ ترهین قانونی همچنان نیازمند تأیید بیرونی است.';
    }
    statusLabel(value: string) {
        return (
            (
                {
                    REGISTERED_UNVERIFIED: 'مشخصات ثبت‌شده؛ تأیید هویت ملک موجود نیست',
                    REGISTERED_EVIDENCE_BOUND: 'مشخصات ثبت‌شده با شاهد هویت؛ تأیید قانونی مستقل است',
                    RECORDED_UNVERIFIED: 'ارزیابی ثبت‌شده؛ شاهد معتبر تأیید نشده',
                    EVIDENCE_VERIFIED: 'شاهد فنی بررسی‌شده؛ پذیرش رسمی مستقل است',
                    NOT_VERIFIED: 'تأیید نشده',
                    NOT_ENABLED: 'در دسترس نیست؛ تأیید قانونی ثبت نشده',
                    PREPARED: 'اطلاعات آماده‌سازی ثبت‌شده',
                    AWAITING_EXTERNAL_VERIFICATION: 'در انتظار تأیید معتبر بیرونی',
                    REJECTED: 'پیش‌نیاز ناموفق؛ جزئیات را بررسی کنید',
                    NOT_APPLICABLE: 'طبق شاهد سیاست، کاربرد ندارد',
                    NOT_PAID: 'پرداخت تأیید نشده',
                    NOT_REGISTERED_AUTHORITATIVELY: 'پرداخت معتبر ثبت نشده',
                    UNVERIFIED: 'تأیید نشده',
                    VERIFIED: 'شاهد پرداخت بررسی‌شده',
                    PROPERTY_REGISTERED: 'ثبت ملک',
                    PROPERTY_UPDATED: 'اصلاح مشخصات ملک',
                    VALUATION_RECORDED: 'ثبت ارزیابی',
                    MORTGAGE_PREPARED: 'آماده‌سازی ترهین',
                    PROPERTY: 'ثبت یا اصلاح مشخصات ملک',
                    VALUATION: 'ثبت ارزیابی جدید',
                    PREPARATION: 'ثبت اطلاعات آماده‌سازی ترهین',
                } as Record<string, string>
            )[value] || 'وضعیت گزارش‌شده نیازمند بررسی تخصصی است'
        );
    }
    purposeLabel(value: string) {
        return (
            ({ DEED: 'سند ملک', VALUATION: 'مدرک ارزیابی', MORTGAGE: 'مدرک ترهین' } as Record<string, string>)[value] ||
            'کاربرد نامشخص'
        );
    }
    resultLabel(value: string) {
        return (
            (
                {
                    PASS: 'بررسی موفق',
                    FAIL: 'پیش‌نیاز برقرار نیست',
                    BLOCKED: 'نیازمند تکمیل یا شاهد معتبر',
                    NOT_APPLICABLE: 'غیرقابل اعمال',
                } as Record<string, string>
            )[value] || 'نتیجه ناشناخته؛ بررسی لازم است'
        );
    }
    findingTitle(id: string) {
        return (
            (
                {
                    policy: 'شرایط وثیقه در سیاست وام',
                    'first-collateral': 'وثیقه اول پیش از پرداخت',
                    property: 'مشخصات ملک',
                    'physical-identity': 'هویت فیزیکی ملک',
                    usage: 'کنترل استفاده هم‌زمان',
                    valuation: 'اعتبار ارزیابی',
                    'latest-valuation': 'آخرین ارزیابی معتبر',
                    'valuation-review': 'پذیرش مستقل ارزیابی',
                    value: 'کفایت ارزش ملک',
                    seller: 'رابطه فروشنده با کارمند',
                    owner: 'شرایط مالک',
                    'document-DEED': 'مدارک سند',
                    'document-VALUATION': 'مدارک ارزیابی',
                    'document-MORTGAGE': 'مدارک ترهین',
                    legal: 'تأیید ترهین قانونی',
                } as Record<string, string>
            )[id] || 'بررسی تکمیلی گزارش‌شده توسط سرور'
        );
    }
    findingMessage(c: Readiness['checks'][number]) {
        if (c.result === 'PASS') return 'این کنترل طبق شواهد همین پاسخ موفق بوده است؛ سایر پیش‌نیازها مستقل‌اند.';
        if (c.result === 'NOT_APPLICABLE') return 'این کنترل طبق شواهد سیاست این پاسخ کاربرد ندارد.';
        if (c.id === 'usage')
            return c.result === 'FAIL'
                ? 'این ملک دارای تعارض استفاده است. کارشناس مجاز باید وضعیت رزرو را بررسی کند؛ اطلاعات پرونده دیگر نمایش داده نمی‌شود.'
                : 'هویت معتبر ملک برای بررسی استفاده قبلی در دسترس نیست.';
        if (c.id === 'value')
            return c.result === 'FAIL'
                ? 'ارزش معتبر ملک برای پوشش بدهی کافی نیست.'
                : 'اطلاعات معتبر بدهی، ارزیابی یا شرایط کفایت وثیقه برای مقایسه در دسترس نیست.';
        if (c.id === 'legal')
            return 'تکمیل ترهین قانونی هنوز تأیید نشده است. ثبت آماده‌سازی این مانع را برطرف نمی‌کند.';
        if (c.id.startsWith('document-'))
            return 'مدرک مرتبط هنوز طبق سیاست و شاهد معتبر تکمیل و تأیید نشده است؛ بارگذاری به تنهایی کافی نیست.';
        return c.reason;
    }
    findingSection(id: string) {
        if (id.startsWith('document-')) return 'documents';
        if (['valuation', 'latest-valuation', 'valuation-review', 'value'].includes(id)) return 'valuations';
        if (['seller', 'owner'].includes(id)) return 'parties';
        if (id === 'legal') return 'mortgage';
        if (['property', 'physical-identity'].includes(id)) return 'property';
        return null;
    }
    showSection(id: string) {
        if (!this.sections.some((x) => x.id === id)) return;
        this.section = id;
        setTimeout(() => document.getElementById('collateral-section-heading')?.focus());
    }
    private leave(resume: () => void) {
        return !this.busy && allowEditLeave(this.edits, resume);
    }
    reloadWorklist() {
        if (!this.leave(() => this.reloadWorklist())) return;
        this.load();
    }
    page(direction: number) {
        if (!this.leave(() => this.page(direction))) return;
        this.offset = Math.max(0, this.offset + 20 * direction);
        this.load();
    }
    changeView(value: CollateralView) {
        if (!this.leave(() => this.changeView(value))) return;
        this.edits?.saved();
        this.view = value;
        this.offset = 0;
        this.switchView();
    }
    recoverPending() {
        if (!this.pending) return;
        this.recoveryKey = this.pending.key;
        this.recover();
    }
    inspectConflict() {
        if (!this.selected || !this.propertyId) return;
        const context = this.context,
            app = this.selected.id,
            id = this.propertyId;
        this.client.detail(app, id, this.view).subscribe({
            next: (r) => {
                if (context === this.context && this.propertyId === id) this.serverConflict = r;
            },
            error: (e) => this.fail(e),
        });
    }
    adoptServer() {
        if (!this.serverConflict || !this.leave(() => this.adoptServer())) return;
        const p = this.serverConflict.property;
        this.conflicted = false;
        this.error = '';
        this.serverConflict = null;
        this.selectProperty(p);
        this.refresh();
    }
    loanTypeTitles: Record<string, string> = {};
    referenceAdministration = true;
    view: CollateralView = 'applicant';
    items: JourneyView[] = [];
    selected: JourneyView | null = null;
    properties: PropertyRecord[] = [];
    applicationRevision = '';
    propertyId: string | null = null;
    propertyRevision = '0';
    property: PropertyData = this.emptyProperty();
    detail: CollateralDetail | null = null;
    readiness: Readiness | null = null;
    events: any[] = [];
    loading = false;
    error = '';
    message = '';
    pending: CollateralCommand | null = null;
    recoveryKey = '';
    document: DocumentReference = { itemId: '', versionId: '', purpose: 'DEED' };
    valuation = {
        appraiserId: '',
        valuationDate: '',
        tariffId: '',
        value: { value: '', unit: '' },
        feeMethod: 'CASH',
        feeEvidence: null as string | null,
        notes: '',
        mortgageable: true,
        reasonId: null as string | null,
        documents: [] as DocumentReference[],
    };
    mortgage = {
        valuationId: '',
        mortgageDate: '',
        agreementReference: '',
        permitReference: '',
        notaryId: null as string | null,
        notes: '',
        documents: [] as DocumentReference[],
    };
    kind: ReferenceKind = 'notary';
    references: ReferenceRecord[] = [];
    referenceData: any = {};
    referenceId: string | null = null;
    referenceRevision = '0';
    referenceOffset = 0;
    hasMore = false;
    codePolicy = 'UNRESOLVED';
    choices: Partial<Record<ReferenceKind, ReferenceRecord[]>> = {};
    fieldLabels: Record<string, string> = {
        code: 'کد داخلی؛شناسه قانونی نیست',
        title: 'عنوان',
        address: 'آدرس',
        telephone: 'تلفن',
        fullName: 'نام ونام خانوادگی',
        organizationId: 'شناسه سازمان معرفی‌کننده',
        tariffTypeId: 'شناسه نوع تعرفه',
        cityRef: 'مرجع شهرستان',
        effectiveDate: 'تاریخ اجرا؛YYYY-MM-DD',
    };
    constructor(
        private client: CollateralClient,
        private journeys: JourneyClient,
        private route: ActivatedRoute,
    ) {}
    get busy() {
        return this.loading || !!this.pending;
    }
    get referenceFields() {
        return {
            notary: ['code', 'address', 'telephone'],
            organization: ['code', 'title'],
            appraiser: ['code', 'fullName', 'organizationId'],
            'tariff-type': ['code', 'title'],
            tariff: ['tariffTypeId', 'cityRef', 'effectiveDate'],
            reason: ['code', 'title'],
        }[this.kind];
    }
    emptyProperty(): PropertyData {
        return {
            deedNumber: '',
            deedKind: 'ORIGINAL',
            provinceRef: '',
            cityRef: '',
            sellerReference: '',
            ownerReference: '',
            documents: [],
        };
    }
    ngOnInit() {
        this.newReference();
        this.load();
        if (this.view === 'administrator' && this.referenceAdministration) this.loadCatalog();
        const id = this.route.snapshot.queryParamMap.get('application');
        if (id) this.journeys.read(id, this.view).subscribe({ next: (r) => this.open(r), error: (e) => this.fail(e) });
    }
    switchView() {
        ++this.context;
        ++this.choiceSequence;
        this.choices = {};
        this.selected = null;
        this.detail = null;
        this.properties = [];
        this.load();
        if (this.view === 'administrator' && this.referenceAdministration) this.loadCatalog();
    }
    load() {
        const sequence = ++this.readSequence;
        this.loading = true;
        this.error = '';
        this.journeys.list(this.view, this.offset).subscribe({
            next: (r) => {
                if (sequence !== this.readSequence) return;
                this.items = r.items;
                this.hasMoreApplications = r.hasMore;
                this.loading = false;
            },
            error: (e) => {
                if (sequence !== this.readSequence) return;
                this.items = [];
                this.fail(e);
            },
        });
    }
    open(item: JourneyView) {
        if (!this.leave(() => this.open(item))) return;
        ++this.context;
        this.selected = item;
        this.newProperty();
        this.refresh();
        if (this.view === 'administrator') this.loadChoices();
    }
    refresh() {
        if (!this.selected) return;
        const context = this.context;
        this.loading = true;
        this.client.list(this.selected.id, this.view).subscribe({
            next: (r) => {
                if (context !== this.context) return;
                this.properties = r.items;
                this.applicationRevision = r.applicationRevision;
                this.loading = false;
                if (this.propertyId) {
                    const p = r.items.find((x) => x.id === this.propertyId);
                    if (p) this.selectProperty(p);
                }
            },
            error: (e) => this.fail(e),
        });
    }
    newProperty() {
        if (!this.leave(() => this.newProperty())) return;
        ++this.context;
        this.edits?.saved();
        this.resetEntryForms();
        this.propertyId = null;
        this.propertyRevision = '0';
        this.property = this.emptyProperty();
        this.detail = null;
        this.readiness = null;
        this.events = [];
        this.section = 'property';
        this.conflicted = false;
        this.serverConflict = null;
    }
    selectProperty(p: PropertyRecord) {
        if (!this.selected) return;
        if (!this.leave(() => this.selectProperty(p))) return;
        const context = ++this.context;
        this.edits?.saved();
        this.resetEntryForms();
        this.propertyId = p.id;
        this.propertyRevision = p.revision;
        this.property = JSON.parse(JSON.stringify(p.data));
        this.detail = null;
        this.readiness = null;
        this.events = [];
        this.conflicted = false;
        this.serverConflict = null;
        this.section = 'overview';
        this.client.detail(this.selected.id, p.id, this.view).subscribe({
            next: (r) => {
                if (context !== this.context) return;
                this.detail = r;
            },
            error: (e) => {
                if (context === this.context) this.fail(e);
            },
        });
        this.check();
    }
    addDocument() {
        if (
            this.property.documents.some(
                (d) => d.itemId === this.document.itemId && d.versionId === this.document.versionId,
            )
        ) {
            this.error = 'ارجاع نسخه مدرک تکراری است.';
            return;
        }
        this.property.documents.push({ ...this.document });
        this.edits?.mark('property');
        this.document = { itemId: '', versionId: '', purpose: 'DEED' };
    }
    saveProperty() {
        if (!this.selected) return;
        this.command(
            'application-collateral/' +
                this.selected.id +
                (this.propertyId ? '/' + this.propertyId + '/property' : '/properties'),
            {
                expectedApplicationRevision: this.applicationRevision,
                expectedRevision: this.propertyRevision,
                data: this.property,
            },
        );
    }
    saveValuation() {
        if (!this.selected || !this.propertyId) return;
        this.command('application-collateral/' + this.selected.id + '/' + this.propertyId + '/valuations', {
            expectedApplicationRevision: this.applicationRevision,
            expectedPropertyRevision: this.propertyRevision,
            data: {
                ...this.valuation,
                reasonId: this.valuation.mortgageable ? null : this.valuation.reasonId,
                documents: this.property.documents.filter((d) => d.purpose === 'VALUATION'),
            },
        });
    }
    prepare() {
        if (!this.selected || !this.propertyId) return;
        this.command('application-collateral/' + this.selected.id + '/' + this.propertyId + '/preparations', {
            expectedApplicationRevision: this.applicationRevision,
            expectedPropertyRevision: this.propertyRevision,
            data: { ...this.mortgage, documents: this.property.documents.filter((d) => d.purpose === 'MORTGAGE') },
        });
    }
    check() {
        if (!this.selected || !this.propertyId) return;
        const context = this.context;
        this.client.readiness(this.selected.id, this.propertyId, this.view).subscribe({
            next: (r) => {
                if (context === this.context) this.readiness = r;
            },
            error: (e) => {
                if (context === this.context) this.fail(e);
            },
        });
    }
    history() {
        if (!this.selected || !this.propertyId) return;
        const context = this.context;
        this.client.history(this.selected.id, this.propertyId, this.view).subscribe({
            next: (r) => {
                if (context === this.context) this.events = r;
            },
            error: (e) => {
                if (context === this.context) this.fail(e);
            },
        });
    }
    loadChoices() {
        const sequence = ++this.choiceSequence;
        for (const k of ['appraiser', 'tariff', 'reason', 'notary'] as ReferenceKind[])
            this.client.catalogs(k).subscribe({
                next: (r) => {
                    if (sequence === this.choiceSequence) this.choices[k] = r.items;
                },
                error: (e) => {
                    if (sequence === this.choiceSequence) this.fail(e);
                },
            });
    }
    loadCatalog(next = false) {
        this.referenceOffset = next ? this.referenceOffset + 50 : 0;
        this.newReference();
        this.client.catalogs(this.kind, this.referenceOffset).subscribe({
            next: (r) => {
                this.references = r.items;
                this.hasMore = r.hasMore;
                this.codePolicy = r.codePolicy;
            },
            error: (e) => {
                this.references = [];
                this.fail(e);
            },
        });
    }
    newReference() {
        this.referenceId = null;
        this.referenceRevision = '0';
        this.referenceData = Object.fromEntries(this.referenceFields.map((f) => [f, '']));
        if (this.kind === 'tariff') this.referenceData.fee = { value: '', unit: '' };
        else this.referenceData.active = true;
        if (this.kind === 'appraiser') {
            this.referenceData.bankEmployee = false;
            this.referenceData.personnelCode = null;
        }
    }
    editReference(r: ReferenceRecord) {
        this.referenceId = r.id;
        this.referenceRevision = r.revision;
        this.referenceData = JSON.parse(JSON.stringify(r.data));
    }
    saveReference() {
        const data = JSON.parse(JSON.stringify(this.referenceData));
        if (this.kind === 'appraiser' && !data.bankEmployee) data.personnelCode = null;
        this.command('collateral-catalogs/' + this.kind + (this.referenceId ? '/' + this.referenceId : ''), {
            expectedRevision: this.referenceRevision,
            data,
        });
    }
    referenceHistory() {
        if (this.referenceId)
            this.client
                .catalogHistory(this.kind, this.referenceId)
                .subscribe({ next: (r) => (this.events = r), error: (e) => this.fail(e) });
    }
    command(path: string, body: unknown) {
        if (this.busy) return;
        this.pendingGroup = path.endsWith('/valuations')
            ? 'valuation'
            : path.endsWith('/preparations')
              ? 'mortgage'
              : path.startsWith('application-collateral')
                ? 'property'
                : 'reference';
        this.message = '';
        this.conflicted = false;
        this.pending = { path, view: this.view, key: crypto.randomUUID(), body: JSON.parse(JSON.stringify(body)) };
        this.retry();
    }
    retry() {
        if (!this.pending) return;
        this.loading = true;
        this.error = '';
        const c = this.pending;
        this.client.execute(c).subscribe({
            next: (r) => {
                const previousSection = this.section;
                this.pending = null;
                this.loading = false;
                this.edits?.saved(this.pendingGroup);
                this.message = 'نتیجه پایدار ثبت شد؛ثبت قانونی یاپرداخت نیست.';
                if (c.path.startsWith('collateral-catalogs')) {
                    this.loadCatalog();
                    this.loadChoices();
                } else {
                    if (c.path.endsWith('/properties') || c.path.endsWith('/property')) this.propertyId = r.id;
                    this.refreshSaved(previousSection);
                }
            },
            error: (e) => {
                if (e.status >= 400 && e.status < 500) this.pending = null;
                this.fail(e);
            },
        });
    }
    recover() {
        if (!this.selected && this.view !== 'administrator') return;
        this.loading = true;
        const query =
            this.pending?.path.startsWith('collateral-catalogs') || !this.selected
                ? this.client.recoverCatalog(this.kind, this.recoveryKey)
                : this.client.recover(this.selected.id, this.recoveryKey, this.view);
        query.subscribe({
            next: (r) => {
                this.loading = false;
                const own = this.pending?.key === this.recoveryKey;
                const path = this.pending?.path;
                if (own) {
                    this.pending = null;
                    this.edits?.saved(this.pendingGroup);
                }
                this.message = 'نتیجه ذخیره‌شده بازیابی شد؛برای وضعیت فعلی بازخوانی کنید.';
                // Recovery of another operation must never replace the active local form.
                if (own && !this.edits?.dirty) {
                    if (path?.endsWith('/properties') || path?.endsWith('/property')) this.propertyId = r.id;
                    if (path?.startsWith('collateral-catalogs')) {
                        this.loadCatalog();
                        this.loadChoices();
                    } else this.refreshSaved(this.section);
                }
            },
            error: (e) => this.fail(e),
        });
    }
    private fail(e: any) {
        this.loading = false;
        this.conflicted = e.status === 409;
        this.error =
            e.status === 409
                ? 'نسخه یارزرو ملک تعارض دارد؛بازخوانی وارزیابی مجدد لازم است.'
                : e.status === 403 || e.status === 404
                  ? 'دسترسی به داده در دامنه مجاز تأیید نشد.'
                  : 'قرارداد یا شاهد معتبر در دسترس نیست؛داده جایگزین یا موفقیت فرضی نداریم.';
    }
    private refreshSaved(section: string) {
        if (!this.selected) return;
        const context = this.context,
            id = this.propertyId;
        this.client.list(this.selected.id, this.view).subscribe({
            next: (r) => {
                if (context !== this.context) return;
                this.applicationRevision = r.applicationRevision;
                this.properties = r.items;
                const p = r.items.find((x) => x.id === id);
                if (!p) return;
                this.propertyRevision = p.revision;
                if (!this.edits?.dirty) this.property = JSON.parse(JSON.stringify(p.data));
                this.client.detail(this.selected!.id, p.id, this.view).subscribe({
                    next: (d) => {
                        if (context === this.context) {
                            this.detail = d;
                            this.section = section;
                        }
                    },
                    error: (e) => {
                        if (context === this.context) this.fail(e);
                    },
                });
                this.check();
            },
            error: (e) => {
                if (context === this.context) this.fail(e);
            },
        });
    }
}
