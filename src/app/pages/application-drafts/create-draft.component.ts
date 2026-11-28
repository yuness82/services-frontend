import { ReferenceUiModule } from '../../shared/reference-ui.module';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { PERSONNEL_PRESENTATION, ApplicationPeople } from '../../foundation/ui/personnel-presentation';
import { EmployeeProfileComponent } from '../../foundation/ui/employee-profile.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { PageFrameComponent } from '../../foundation/ui/page-frame.component';
import { ApplicationDraftClient, DraftView } from './application-draft.component';
import { JourneyClient, JourneyCommand } from '../application-journey/journey.client';

export interface CreateDraftInput {
    initiationChannel: 'employee' | 'invitation' | 'administrative';
    employeeRef: string;
    beneficiary: { kind: 'employee' | 'dependent'; ref: string };
    loanTypeRef: string;
    calculationDate: string;
    notes: string;
}
import { EditBoundaryDirective } from '../../foundation/ui/unsaved-changes';
import { JalaliDateInputComponent } from '../../foundation/ui/jalali-date-input.component';
@Component({
    standalone: true,
    imports: [
        ReferenceUiModule,
        CommonModule,
        FormsModule,
        HttpClientModule,
        RouterModule,
        ButtonModule,
        PageFrameComponent,
        EditBoundaryDirective,
        JalaliDateInputComponent,
        EmployeeProfileComponent,
    ],
    templateUrl: './create-draft.component.html',
    styleUrls: ['../../foundation/ui/application-workspace.scss'],
})
export class CreateDraftComponent implements OnDestroy, OnInit {
    readonly beneficiaryChoices = [{value:'employee',label:'خود کارمند'},{value:'dependent',label:'وابسته / مستمری‌بگیر'}];
    readonly initiationChoices = [{value:'employee',label:'کارمند'},{value:'invitation',label:'دعوت'},
        {value:'administrative',label:'ثبت اداری مجاز'}];
    get loanTypeChoices() { return [{value:'',label:'انتخاب کنید'},...this.loanTypes.map(t=>({value:t.id,
        label:(this.diagnosticsAllowed ? t.code+' — ' : '')+t.title}))]; }
    private personnel = inject(PERSONNEL_PRESENTATION, { optional: true });
    people: ApplicationPeople | null = null;
    diagnosticsAllowed = false;
    ngOnInit() {
        if (this.personnel) this.subscriptions.add(this.personnel.own().subscribe({
            next: (people) => {
                this.people = people;
                this.input.employeeRef = people?.employee.personRef ?? '';
                this.input.beneficiary = people?.beneficiary
                    ? {kind:'dependent',ref:people.beneficiary.personRef}
                    : {kind:'employee',ref:this.input.employeeRef};
            },
            error: () => { this.people = null; this.input.employeeRef = ''; }
        }));
        this.loadLoanTypes();
    }
    private changeDetector = inject(ChangeDetectorRef);
    createdJourneyId: string | null = null;
    pendingJourney: JourneyCommand | null = null;
    startJourney() {
        if (!this.created || this.loading || this.pending) return;
        if (this.createdJourneyId) {
            void this.openCreatedJourney();
            return;
        }
        this.pendingJourney ??= {
            view: 'applicant',
            id: null,
            action: 'create',
            key: crypto.randomUUID(),
            body: { draftId: this.created.id, expectedDraftRevision: this.created.revision },
        };
        this.loading = true;
        this.error = '';
        this.subscriptions.add(
            this.journey.execute(this.pendingJourney).subscribe({
                next: (result) => {
                    this.pendingJourney = null;
                    this.loading = false;
                    this.createdJourneyId = result.id;
                    // Propagate the acknowledged operation to the unsaved-changes guard before navigation.
                    this.changeDetector.detectChanges();
                    void this.openCreatedJourney();
                },
                error: (e) => {
                    this.loading = false;
                    if (e.status >= 400 && e.status < 500) {
                        this.pendingJourney = null;
                        this.error =
                            e.status === 409
                                ? 'گردش این پیش‌نویس یا نسخه آن تغییر کرده است؛ پرونده قبلی را از کارتابل باز کنید.'
                                : 'اختیار یا ورودی شروع گردش تأیید نشد؛ پیش‌نویس ذخیره‌شده حفظ شده است.';
                    } else this.error = 'نتیجه شروع گردش نامشخص است؛ همان عملیات را پیگیری کنید. پیش‌نویس تازه نسازید.';
                },
            }),
        );
    }
    private openCreatedJourney() {
        return this.router.navigate(['/loan/applications'], {
            queryParams: { application: this.createdJourneyId, section: 'overview' },
        });
    }
    @ViewChild(EditBoundaryDirective) edits?: EditBoundaryDirective;
    setCalculationDate(value: string) {
        this.input.calculationDate = value;
    }
    input: CreateDraftInput = {
        initiationChannel: 'employee',
        employeeRef: '',
        beneficiary: { kind: 'employee', ref: '' },
        loanTypeRef: '',
        calculationDate: '',
        notes: '',
    };
    pending: { operationId: string; body: CreateDraftInput } | null = null;
    created: DraftView | null = null;
    loading = false;
    error = '';
    private subscriptions = new Subscription();
    loanTypes: { id: string; code: string; title: string }[] = [];
    constructor(
        private client: ApplicationDraftClient,
        private journey: JourneyClient,
        private router: Router,
    ) {}
    typesLoading = false;
    typesError = false;
    loadLoanTypes() {
        if(this.typesLoading)return;
        this.typesLoading=true;this.typesError=false;
        this.subscriptions.add(this.journey.loanTypes('applicant').subscribe({
            next: (r) => {this.loanTypes=r.items;this.typesLoading=false;},
            error: () => {
                this.loanTypes = [];
                this.typesError=true;this.typesLoading=false;
            },
        }));
    }
    submit(valid: boolean) {
        if (!valid || this.pending || this.loading || this.created) return;
        const body = {
            ...this.input,
            beneficiary: {
                ...this.input.beneficiary,
                ref: this.input.beneficiary.kind === 'employee' ? this.input.employeeRef : this.input.beneficiary.ref,
            },
        };
        this.pending = { operationId: crypto.randomUUID(), body };
        this.sendPending();
    }
    sendPending() {
        if (!this.pending || this.loading) return;
        this.loading = true;
        this.error = '';
        this.subscriptions.add(
            this.client.create(this.pending).subscribe({
                next: (result) => {
                    this.created = result;
                    this.edits?.saved();
                    this.pending = null;
                    this.loading = false;
                },
                error: (e: HttpErrorResponse) => {
                    this.loading = false;
                    if (e.status === 400 || e.status === 409) {
                        this.pending = null;
                        this.error =
                            e.status === 409
                                ? 'عملیات یا پیش‌نویس متعارض است؛ پیش‌نویس موجود را تعیین تکلیف کنید.'
                                : 'ورودی معتبر نیست؛ مشخصات و تاریخ را بررسی کنید.';
                    } else
                        this.error =
                            'ایجاد تأیید نشده است؛ اتصال معتبر IAM/HR ممکن است در دسترس نباشد یا نتیجه نامعلوم باشد. همان عملیات را پیگیری کنید؛ فرم را بازنشانی نکنید.';
                },
            }),
        );
    }
    ngOnDestroy() {
        this.subscriptions.unsubscribe();
    }
}
