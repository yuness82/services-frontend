import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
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
    imports: [CommonModule, FormsModule, HttpClientModule, RouterModule, PageFrameComponent],
    template: ` <loan-page-frame
        title="ملک،ارزیابی و آمادگی رهن"
        description="ثبت پایدار و نسخه‌دار؛آماده‌سازی با ثبت قانونی متفاوت است"
        [loading]="loading"
        [error]="error"
        ><div dir="rtl">
            <a routerLink="/loan/applications/evidence">مدارک درخواست</a> |
            <a routerLink="/loan/applications/readiness">آمادگی درخواست</a>
            <p role="status">
                ثبت قانونی رهن،پرداخت و ارسال رسمی فعال نیست. هویت ملک،روابط HR،بدهی مالی و اختیار کارشناس باید ازمنابع
                معتبر تأیید شوند.
            </p>
            <label for="collateral-view">نمای درخواستی</label
            ><select id="collateral-view" [(ngModel)]="view" (ngModelChange)="switchView()" [disabled]="busy">
                <option value="applicant">پرونده‌های خودم</option>
                <option value="administrator">کارشناس مجاز</option>
            </select>
            <p>انتخاب نما اختیار ایجاد نمی‌کند؛IAM سمت سرور کنترل می‌شود.</p>
            <button (click)="load()" [disabled]="busy">بازخوانی درخواست‌ها</button>
            <p *ngIf="!loading && !items.length && !error">درخواستی در دامنه مجاز موجود نیست.</p>
            <ul>
                <li *ngFor="let item of items">
                    <button (click)="open(item)" [disabled]="busy">{{ loanTypeTitles[item.loanTypeRef] || item.loanTypeRef }} / <bdi>{{ item.id }}</bdi></button>
                </li>
            </ul>
            <section *ngIf="selected">
                <h2>املاک درخواست</h2>
                <p>نسخه درخواست {{ applicationRevision }}</p>
                <p *ngIf="!properties.length">ملکی ثبت نشده است.</p>
                <button (click)="newProperty()" [disabled]="busy">ثبت ملک جدید</button>
                <ul>
                    <li *ngFor="let p of properties">
                        <button (click)="selectProperty(p)" [disabled]="busy">
                            {{ p.data.deedNumber }} / {{ p.state }} / نسخه {{ p.revision }}
                        </button>
                    </li>
                </ul>
                <form #propertyForm="ngForm" (ngSubmit)="saveProperty()">
                    <h3>{{ propertyId ? 'ویرایش نسخه ملک' : 'ملک جدید' }}</h3>
                    <label for="deed-number">شماره سند</label
                    ><input
                        id="deed-number"
                        name="deedNumber"
                        [(ngModel)]="property.deedNumber"
                        required
                        maxlength="256"
                        [disabled]="busy"
                    />
                    <label for="deed-kind">نوع سند</label
                    ><select id="deed-kind" name="deedKind" [(ngModel)]="property.deedKind" [disabled]="busy">
                        <option value="ORIGINAL">اصل سند</option>
                        <option value="SUPPORTING">سند پشتوانه</option>
                    </select>
                    <label for="property-province">مرجع استان</label
                    ><input
                        id="property-province"
                        name="province"
                        [(ngModel)]="property.provinceRef"
                        required
                        [disabled]="busy"
                    />
                    <label for="property-city">مرجع شهرستان</label
                    ><input id="property-city" name="city" [(ngModel)]="property.cityRef" required [disabled]="busy" />
                    <label for="property-seller">مرجع فروشنده؛نیازمند تأیید</label
                    ><input
                        id="property-seller"
                        name="seller"
                        [(ngModel)]="property.sellerReference"
                        required
                        [disabled]="busy"
                    />
                    <label for="property-owner">مرجع مالک حقوقی؛مستقل ازفروشنده</label
                    ><input
                        id="property-owner"
                        name="owner"
                        [(ngModel)]="property.ownerReference"
                        required
                        [disabled]="busy"
                    />
                    <p *ngIf="propertyForm.invalid && propertyForm.touched" role="alert">
                        شماره سند،استان،شهرستان،فروشنده ومالک الزامی‌اند؛ادعای واردشده به‌تنهایی تأیید هویت نیست.
                    </p>
                    <button type="submit" [disabled]="busy || propertyForm.invalid">ذخیره نسخه ملک</button>
                </form>
                <h3>ارجاع نسخه مدارک موجود</h3>
                <p>URL آزاد پذیرفته نمی‌شود؛نسخه پذیرفته‌شده ومرتبط درسامانه مدارک لازم است.</p>
                <label for="document-item">شناسه مدرک</label
                ><input id="document-item" [(ngModel)]="document.itemId" [disabled]="busy" />
                <label for="document-version">شناسه نسخه</label
                ><input id="document-version" [(ngModel)]="document.versionId" [disabled]="busy" />
                <label for="document-purpose">کاربرد</label
                ><select id="document-purpose" [(ngModel)]="document.purpose" [disabled]="busy">
                    <option value="DEED">سند</option>
                    <option value="VALUATION">ارزیابی</option>
                    <option value="MORTGAGE">رهن</option></select
                ><button (click)="addDocument()" [disabled]="busy || !document.itemId || !document.versionId">
                    افزودن ارجاع به فرم
                </button>
                <ul>
                    <li *ngFor="let d of property.documents">{{ d.purpose }} / {{ d.itemId }} / {{ d.versionId }}</li>
                </ul>
                <section *ngIf="detail">
                    <h2>تاریخچه ارزیابی</h2>
                    <p *ngIf="!detail.valuations.length">ارزیابی ثبت نشده است.</p>
                    <ul>
                        <li *ngFor="let v of detail.valuations">
                            {{ v.data.value.value }} {{ v.data.value.unit }}؛{{ v.state }}؛پذیرش مستقل کارشناس
                            {{ v.reviewAcceptance }}؛ثبت {{ v.recordedAt }}؛نسخه {{ v.id }}؛هزینه {{ v.fee.value }}
                            {{ v.fee.unit }} / {{ v.feePaymentState }}
                        </li>
                    </ul>
                    <form *ngIf="view === 'administrator'" #valuationForm="ngForm" (ngSubmit)="saveValuation()">
                        <h3>ارزیابی جدید</h3>
                        <label for="appraiser-id">ارزیاب مجاز منطقه</label
                        ><select
                            id="appraiser-id"
                            name="appraiser"
                            [(ngModel)]="valuation.appraiserId"
                            required
                            [disabled]="busy"
                        >
                            <option value="">انتخاب کنید</option>
                            <option *ngFor="let x of choices.appraiser" [value]="x.id">
                                {{ x.data.fullName }} / {{ x.data.code }}
                            </option>
                        </select>
                        <label for="valuation-date">تاریخ ارزیابی؛قراردادdate-only</label
                        ><input
                            id="valuation-date"
                            name="valuationDate"
                            type="date"
                            [(ngModel)]="valuation.valuationDate"
                            required
                            [disabled]="busy"
                        />
                        <label for="tariff-id">نسخه صریح تعرفه؛انتخاب خودکار نداریم</label
                        ><select
                            id="tariff-id"
                            name="tariff"
                            [(ngModel)]="valuation.tariffId"
                            required
                            [disabled]="busy"
                        >
                            <option value="">انتخاب کنید</option>
                            <option *ngFor="let x of choices.tariff" [value]="x.id">
                                {{ x.data.cityRef }} / {{ x.data.effectiveDate }} / {{ x.data.fee.value }}
                                {{ x.data.fee.unit }}
                            </option>
                        </select>
                        <label for="valuation-value">ارزش اعلامی ملک</label
                        ><input
                            id="valuation-value"
                            name="value"
                            [(ngModel)]="valuation.value.value"
                            pattern="[0-9]+(\\.[0-9]+)?"
                            required
                            [disabled]="busy"
                        />
                        <label for="valuation-unit">واحد مبلغ؛تبدیل خودکار نداریم</label
                        ><input
                            id="valuation-unit"
                            name="unit"
                            [(ngModel)]="valuation.value.unit"
                            required
                            [disabled]="busy"
                        />
                        <label for="fee-method">روش پرداخت هزینه؛بدون ایجاد پرداخت</label
                        ><select id="fee-method" name="feeMethod" [(ngModel)]="valuation.feeMethod" [disabled]="busy">
                            <option value="CASH">نقدی</option>
                            <option value="PAYROLL_DEDUCTION">کسر ازحقوق</option>
                        </select>
                        <label for="mortgageable">قابلیت رهن اعلامی</label
                        ><input
                            id="mortgageable"
                            name="mortgageable"
                            type="checkbox"
                            [(ngModel)]="valuation.mortgageable"
                            [disabled]="busy"
                        />
                        <label for="reason-id">دلیل عدم ترهین</label
                        ><select
                            id="reason-id"
                            name="reason"
                            [(ngModel)]="valuation.reasonId"
                            [required]="!valuation.mortgageable"
                            [disabled]="busy || valuation.mortgageable"
                        >
                            <option [ngValue]="null">انتخاب کنید</option>
                            <option *ngFor="let x of choices.reason" [value]="x.id">{{ x.data.title }}</option>
                        </select>
                        <label for="valuation-notes">توضیحات ارزیابی</label
                        ><textarea
                            id="valuation-notes"
                            name="notes"
                            [(ngModel)]="valuation.notes"
                            maxlength="4000"
                            [disabled]="busy"
                        ></textarea>
                        <p>
                            زمان قیمت‌گذاری،ثبت وپرداختِ اثبات‌شده فقط توسط سرور ثبت می‌شود؛ثبت روش پرداخت،پرداخت واقعی
                            نیست.
                        </p>
                        <button [disabled]="busy || valuationForm.invalid" type="submit">
                            ثبت ارزیابی جدید باحفظ سابقه
                        </button>
                    </form>
                    <form *ngIf="view === 'administrator'" #mortgageForm="ngForm" (ngSubmit)="prepare()">
                        <h3>آماده‌سازی رکورد رهن</h3>
                        <label for="mortgage-valuation">آخرین ارزیابی</label
                        ><select
                            id="mortgage-valuation"
                            name="mortgageValuation"
                            [(ngModel)]="mortgage.valuationId"
                            required
                            [disabled]="busy"
                        >
                            <option value="">انتخاب کنید</option>
                            <option *ngFor="let v of detail.valuations" [value]="v.id">
                                {{ v.id }} / {{ v.recordedAt }}
                            </option>
                        </select>
                        <label for="mortgage-date">تاریخ رهن اعلامی</label
                        ><input
                            id="mortgage-date"
                            name="mortgageDate"
                            type="date"
                            [(ngModel)]="mortgage.mortgageDate"
                            required
                            [disabled]="busy"
                        />
                        <label for="agreement-reference">مرجع پیمان؛تأیید حقوقی جداست</label
                        ><input
                            id="agreement-reference"
                            name="agreement"
                            [(ngModel)]="mortgage.agreementReference"
                            required
                            [disabled]="busy"
                        />
                        <label for="permit-reference">مرجع مجوز؛شماره‌سازی نمی‌شود</label
                        ><input
                            id="permit-reference"
                            name="permit"
                            [(ngModel)]="mortgage.permitReference"
                            required
                            [disabled]="busy"
                        />
                        <label for="notary-id">دفترخانه</label
                        ><select id="notary-id" name="notary" [(ngModel)]="mortgage.notaryId" [disabled]="busy">
                            <option [ngValue]="null">نامشخص</option>
                            <option *ngFor="let x of choices.notary" [value]="x.id">{{ x.data.code }}</option></select
                        ><label for="mortgage-notes">توضیحات</label
                        ><textarea
                            id="mortgage-notes"
                            name="mortgageNotes"
                            [(ngModel)]="mortgage.notes"
                            [disabled]="busy"
                        ></textarea
                        ><button type="submit" [disabled]="busy || mortgageForm.invalid">
                            آماده‌سازی؛ثبت قانونی نیست
                        </button>
                    </form>
                    <h3>آمادگی وثیقه</h3>
                    <button (click)="check()" [disabled]="busy">ارزیابی مجدد</button>
                    <p *ngIf="readiness">{{ readiness.technicalState }}؛ثبت قانونی {{ readiness.legalCompletion }}</p>
                    <ul>
                        <li *ngFor="let c of readiness?.checks">
                            {{ c.result }} — {{ c.reason }} ({{ c.requirement }})
                        </li>
                    </ul>
                    <h3>رکوردهای آماده‌شده</h3>
                    <ul>
                        <li *ngFor="let m of detail.preparations">
                            {{ m.state }} / {{ m.legalCompletion }} / {{ m.recordedAt }}
                        </li>
                    </ul>
                    <button (click)="history()" [disabled]="busy">رویدادهای تاریخی</button>
                    <ul>
                        <li *ngFor="let e of events">
                            {{ e.kind }} / {{ e.recorded_at }} / {{ e.snapshot.revision || e.snapshot.id }}
                        </li>
                    </ul>
                </section>
            </section>
            <section *ngIf="view === 'administrator' && referenceAdministration">
                <h2>کاتالوگ مرجع وثیقه</h2>
                <label for="reference-kind">کاتالوگ</label
                ><select id="reference-kind" [(ngModel)]="kind" (ngModelChange)="loadCatalog()" [disabled]="busy">
                    <option value="notary">دفترخانه</option>
                    <option value="organization">سازمان ارزیابی</option>
                    <option value="appraiser">ارزیاب</option>
                    <option value="tariff-type">نوع تعرفه</option>
                    <option value="tariff">نسخه هزینه تعرفه</option>
                    <option value="reason">دلیل عدم ترهین</option></select
                ><button (click)="newReference()" [disabled]="busy">رکورد جدید</button>
                <p>دامنه یکتایی {{ codePolicy }}؛تعرفه ثبت‌شده ویرایش نمی‌شود؛انتخاب نسخه صریح است.</p>
                <ul>
                    <li *ngFor="let x of references">
                        <button (click)="editReference(x)" [disabled]="busy">
                            {{ x.data.code || x.data.cityRef }} /
                            {{ x.data.title || x.data.fullName || x.data.effectiveDate }} / نسخه {{ x.revision }}
                        </button>
                    </li>
                </ul>
                <button (click)="loadCatalog(true)" [disabled]="busy || !hasMore">صفحه بعد</button>
                <form #referenceForm="ngForm" (ngSubmit)="saveReference()">
                    <ng-container *ngFor="let f of referenceFields"
                        ><label [attr.for]="'reference-' + f">{{ fieldLabels[f] || f }}</label
                        ><input
                            [id]="'reference-' + f"
                            [name]="f"
                            [(ngModel)]="referenceData[f]"
                            required
                            maxlength="2000"
                            [disabled]="busy"
                    /></ng-container>
                    <ng-container *ngIf="kind === 'appraiser'"
                        ><label for="bank-employee">ارزیاب کارمند بانک است</label
                        ><input
                            id="bank-employee"
                            name="bankEmployee"
                            type="checkbox"
                            [(ngModel)]="referenceData.bankEmployee"
                            [disabled]="busy" /><label for="appraiser-personnel">کد پرسنلی</label
                        ><input
                            id="appraiser-personnel"
                            name="personnel"
                            [(ngModel)]="referenceData.personnelCode"
                            [required]="referenceData.bankEmployee"
                            [disabled]="busy || !referenceData.bankEmployee"
                    /></ng-container>
                    <ng-container *ngIf="kind === 'tariff'"
                        ><label for="tariff-fee">مبلغ تعرفه</label
                        ><input
                            id="tariff-fee"
                            name="fee"
                            [(ngModel)]="referenceData.fee.value"
                            required
                            pattern="[0-9]+(\\.[0-9]+)?"
                            [disabled]="busy" /><label for="tariff-unit">واحد مبلغ</label
                        ><input
                            id="tariff-unit"
                            name="feeUnit"
                            [(ngModel)]="referenceData.fee.unit"
                            required
                            [disabled]="busy"
                    /></ng-container>
                    <ng-container *ngIf="kind !== 'tariff'"
                        ><label for="reference-active">فعال</label
                        ><input
                            id="reference-active"
                            name="active"
                            type="checkbox"
                            [(ngModel)]="referenceData.active"
                            [disabled]="busy" /></ng-container
                    ><button
                        type="submit"
                        [disabled]="busy || referenceForm.invalid || (kind === 'tariff' && !!referenceId)"
                    >
                        ذخیره مرجع
                    </button>
                </form>
                <button *ngIf="referenceId" (click)="referenceHistory()" [disabled]="busy">تاریخچه مرجع</button>
            </section>
            <section>
                <h2>بازیابی عملیات نامطمئن</h2>
                <p *ngIf="pending">شناسه عملیات {{ pending.key }}؛نتیجه نامشخص به‌معنای عدم ثبت نیست.</p>
                <button *ngIf="pending" (click)="retry()" [disabled]="loading">تکرار همان ورودی وشناسه</button
                ><label for="collateral-recovery">شناسه عملیات قبلی</label
                ><input id="collateral-recovery" [(ngModel)]="recoveryKey" [disabled]="loading" /><button
                    (click)="recover()"
                    [disabled]="loading || (!selected && view !== 'administrator') || !recoveryKey"
                >
                    بازیابی نتیجه مجاز
                </button>
                <p role="status">{{ message }}</p>
            </section>
        </div></loan-page-frame
    >`,
})
export class CollateralComponent implements OnInit {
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
        if(this.view === 'administrator' && this.referenceAdministration) this.loadCatalog();
    }
    switchView() {
        this.selected = null;
        this.detail = null;
        this.properties = [];
        this.load();
        if (this.view === 'administrator') this.loadCatalog();
    }
    load() {
        this.loading = true;
        this.error = '';
        this.journeys.list(this.view, 0).subscribe({
            next: (r) => {
                this.items = r.items;
                this.loading = false;
            },
            error: (e) => {
                this.items = [];
                this.fail(e);
            },
        });
    }
    open(item: JourneyView) {
        this.selected = item;
        this.newProperty();
        this.refresh();
        if (this.view === 'administrator') this.loadChoices();
    }
    refresh() {
        if (!this.selected) return;
        this.loading = true;
        this.client.list(this.selected.id, this.view).subscribe({
            next: (r) => {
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
        this.propertyId = null;
        this.propertyRevision = '0';
        this.property = this.emptyProperty();
        this.detail = null;
        this.readiness = null;
        this.events = [];
    }
    selectProperty(p: PropertyRecord) {
        if (!this.selected) return;
        this.propertyId = p.id;
        this.propertyRevision = p.revision;
        this.property = JSON.parse(JSON.stringify(p.data));
        this.client.detail(this.selected.id, p.id, this.view).subscribe({
            next: (r) => {
                this.detail = r;
            },
            error: (e) => this.fail(e),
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
        this.client
            .readiness(this.selected.id, this.propertyId, this.view)
            .subscribe({ next: (r) => (this.readiness = r), error: (e) => this.fail(e) });
    }
    history() {
        if (!this.selected || !this.propertyId) return;
        this.client
            .history(this.selected.id, this.propertyId, this.view)
            .subscribe({ next: (r) => (this.events = r), error: (e) => this.fail(e) });
    }
    loadChoices() {
        for (const k of ['appraiser', 'tariff', 'reason', 'notary'] as ReferenceKind[])
            this.client.catalogs(k).subscribe({ next: (r) => (this.choices[k] = r.items), error: (e) => this.fail(e) });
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
                this.pending = null;
                this.loading = false;
                this.message = 'نتیجه پایدار ثبت شد؛ثبت قانونی یاپرداخت نیست.';
                if (c.path.startsWith('collateral-catalogs')) {
                    this.loadCatalog();
                    this.loadChoices();
                } else {
                    if (c.path.endsWith('/properties') || c.path.endsWith('/property')) this.propertyId = r.id;
                    this.refresh();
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
                if (this.pending?.key === this.recoveryKey) this.pending = null;
                this.message = 'نتیجه ذخیره‌شده بازیابی شد؛برای وضعیت فعلی بازخوانی کنید.';
                this.refresh();
            },
            error: (e) => this.fail(e),
        });
    }
    private fail(e: any) {
        this.loading = false;
        this.error =
            e.status === 409
                ? 'نسخه یارزرو ملک تعارض دارد؛بازخوانی وارزیابی مجدد لازم است.'
                : e.status === 403 || e.status === 404
                  ? 'دسترسی به داده در دامنه مجاز تأیید نشد.'
                  : 'قرارداد یا شاهد معتبر در دسترس نیست؛داده جایگزین یا موفقیت فرضی نداریم.';
    }
}
