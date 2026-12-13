// Isolated identity transport only. Synthetic scanner and inquiry proof are not banking verification.
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClientModule, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { EvidenceComponent } from './evidence.component';
import { EvidenceClient } from './evidence.client';
import { AssessmentClient } from '../application-assessment/assessment.client';
import { firstValueFrom } from 'rxjs';
import { OfficeWorklistComponent } from '../application-journey/office-worklist.component';
import { JourneyClient } from '../application-journey/journey.client';
class FixtureTransport implements HttpInterceptor {
    static role = 'applicant';
    intercept(r: HttpRequest<unknown>, next: HttpHandler) {
        const path = r.url.match(
            /\/(application-journeys|application-evidence|application-assessments)(?:\/.*)?$/,
        )?.[0];
        if (!path) throw new Error('Unexpected isolated endpoint');
        return next.handle(
            r.clone({ url: 'http://127.0.0.1:63842' + path, setHeaders: { 'x-fixture-role': FixtureTransport.role } }),
        );
    }
}
describe('Application evidence real RTL/API/PostgreSQL', () => {
    it('replaces required file, authorized reviewer accepts, pending synthetic inquiry later supplies version-pinned evidence with official submission blocked', async () => {
        await TestBed.configureTestingModule({
            imports: [EvidenceComponent, RouterTestingModule],
            providers: [{ provide: HTTP_INTERCEPTORS, useClass: FixtureTransport, multi: true }],
        }).compileComponents();
        const fixture = TestBed.createComponent(EvidenceComponent),
            c = fixture.componentInstance,
            assess = TestBed.inject(AssessmentClient);
        fixture.detectChanges();
        const wait = async (p: () => boolean) => {
            const end = Date.now() + 12000;
            while (!p()) {
                if (Date.now() > end) throw new Error('Evidence browser timeout ' + c.error);
                await new Promise((r) => setTimeout(r, 25));
                fixture.detectChanges();
            }
        };
        try {
            await wait(() => !c.loading && c.items.length > 0);
            let chosen: any;
            for (const item of c.items) {
                c.open(item);
                await wait(() => !c.loading && !!c.checklist);
                if (c.checklist.documents.some((d: any) => d.target.typeRef === 'SYNTHETIC_IDENTITY_DOCUMENT')) {
                    chosen = item;
                    break;
                }
            }
            expect(chosen).toBeTruthy();
            const id = chosen.id;
            expect(fixture.nativeElement.querySelector('[dir="rtl"]')).toBeTruthy();
            let entry = c.checklist.documents.find((d: any) => d.target.typeRef === 'SYNTHETIC_IDENTITY_DOCUMENT'),
                previous = entry.document.versions.length;
            c.files[entry.target.key] = new File(
                ['%PDF-1.4\nSYNTHETIC BROWSER REPLACEMENT\n%%EOF'],
                'browser-replacement.pdf',
                { type: 'application/pdf' },
            );
            c.upload(entry);
            await wait(() => !c.busy && c.checklist.documents[0].document.versions.length === previous + 1);
            entry = c.checklist.documents[0];
            expect(entry.document.versions[0].state).toBe('SUPERSEDED');
            expect(entry.document.versions.at(-1).businessVerification.status).toBe('PENDING_BUSINESS_VERIFICATION');
            const pending = await firstValueFrom(
                assess.assess({
                    id,
                    key: crypto.randomUUID(),
                    view: 'applicant',
                    body: { expectedRevision: c.checklist.applicationRevision },
                }),
            );
            expect(pending.checks.find((x) => x.id === 'document-0')!.result).toBe('EVIDENCE_UNAVAILABLE');
            FixtureTransport.role = 'administrator';
            c.view = 'administrator';
            c.switchView();
            await wait(() => !c.loading && c.items.length > 0);
            c.open(c.items.find((i) => i.id === id)!);
            await wait(() => !c.loading && !!c.checklist);
            entry = c.checklist.documents[0];
            c.reasons[entry.document.versions.at(-1).id] = 'SYNTHETIC_AUTHORIZED_REVIEW_ONLY';
            c.review(entry, entry.document.versions.at(-1), true);
            await wait(() => !c.busy && c.checklist.documents[0].document.versions.at(-1).state === 'ACCEPTED');
            c.history(entry.document.id);
            await wait(() => c.events.some((e) => e.action === 'document-accept'));
            expect(c.events.some((e) => e.action === 'document-upload')).toBeTrue();
            FixtureTransport.role = 'applicant';
            c.view = 'applicant';
            c.switchView();
            await wait(() => !c.loading && c.items.length > 0);
            c.open(c.items.find((i) => i.id === id)!);
            await wait(() => !c.loading && !!c.inquiryChecklist?.targets);
            const target = c.inquiryChecklist.targets.find((t: any) => t.typeRef === 'SYNTHETIC_BROWSER');
            expect(target).toBeTruthy();
            c.requestInquiry(target);
            await wait(
                () => !c.busy && c.checklist.inquiries.some((j: any) => j.target.typeRef === 'SYNTHETIC_BROWSER'),
            );
            await wait(()=>c.checklist.inquiries.some((j:any)=>j.target.typeRef==='SYNTHETIC_BROWSER'&&j.state==='PENDING'));
            await wait(() =>
                c.checklist.inquiries.some(
                    (j: any) => j.target.typeRef === 'SYNTHETIC_BROWSER' && j.state === 'COMPLETED',
                ),
            );
            const acceptedFile=c.checklist.documents[0].document.versions.at(-1),blob=await firstValueFrom(TestBed.inject(EvidenceClient).download(id,c.checklist.documents[0].document.id,acceptedFile.id,'applicant'));
            const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());expect([...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')).toBe(acceptedFile.sha256);
            const fresh = await firstValueFrom(
                assess.assess({
                    id,
                    key: crypto.randomUUID(),
                    view: 'applicant',
                    body: { expectedRevision: c.checklist.applicationRevision },
                }),
            );
            expect(fresh.checks.find((x) => x.id === 'document-0')!.result).toBe('PASS');
            expect(fresh.checks.find((x) => x.id === 'inquiry-5')!.result).toBe('PASS');
            expect(fresh.checks.find((x) => x.id === 'inquiry-1')!.result).toBe('EVIDENCE_UNAVAILABLE');
            expect(fresh.readiness.officialSubmission).toBe('NOT_PERMITTED');
            expect(fresh.readiness.officialApplicationNumber).toBeNull();
            expect(fresh.readiness.financialObligation).toBeFalse();
            const old = await firstValueFrom(assess.read(id, pending.id, 'applicant'));
            expect(old.freshness!.state).toBe('STALE');
            expect(c.error).toBe('');
        } finally {
            fixture.destroy();
            FixtureTransport.role = 'applicant';
        }
    }, 60000);
    it('office worklist reads actual scoped application/evidence pages and filters only the received page', async () => {
        TestBed.resetTestingModule();FixtureTransport.role='administrator';
        await TestBed.configureTestingModule({imports:[OfficeWorklistComponent,HttpClientModule,RouterTestingModule],providers:[{provide:HTTP_INTERCEPTORS,useClass:FixtureTransport,multi:true}]}).compileComponents();
        const fixture=TestBed.createComponent(OfficeWorklistComponent),c=fixture.componentInstance,client=TestBed.inject(JourneyClient);
        try {
            const page=await firstValueFrom(client.list('administrator',0));expect(page.items.length).toBeGreaterThan(0);
            c.items=page.items;c.ngOnChanges();fixture.detectChanges();
            const deadline=Date.now()+12000;
            while(Object.values(c.context).some(r=>r.evidence==='loading')){if(Date.now()>deadline)throw Error('Scoped office evidence did not settle');await new Promise(resolve=>setTimeout(resolve,25));fixture.detectChanges();}
            expect(Object.values(c.context).every(r=>r.evidence==='available')).toBeTrue();
            expect(fixture.nativeElement.textContent).toContain('جست‌وجوی کل پایگاه داده نیست');
            expect(fixture.nativeElement.textContent).toContain('مشخصات منابع انسانی در دسترس نیست');
            c.stateFilter=page.items[0].state;fixture.detectChanges();expect(c.visibleItems.every(i=>i.state===page.items[0].state)).toBeTrue();
            c.search='NONEXISTENT_SYNTHETIC_NAME';fixture.detectChanges();expect(c.visibleItems.length).toBe(0);
            c.clearFilters();fixture.detectChanges();expect(c.visibleItems.length).toBe(page.items.length);
            const link=fixture.nativeElement.querySelector('a');expect(link.getAttribute('href')).toContain('application=');
        } finally {fixture.destroy();FixtureTransport.role='applicant';}
    },30000);
});
