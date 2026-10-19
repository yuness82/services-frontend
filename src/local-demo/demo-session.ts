import { Injectable, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { UnsavedChanges } from '../app/foundation/ui/unsaved-changes';
import { DemoIdentityChange } from './demo-identity-change';
export interface DemoIdentity {
    persona: string;
    label: string;
    actorRef: string;
    personRef: string;
    audience: string;
    scopes: string[];
    allowedPaths: string[];
    defaultPath: string;
    subject: { employeeRef: string; beneficiaryRef: string; beneficiaryKind: string } | null;
    loanTypeId: string;
    policyId: string;
    policyRevision: string;
    policies: Record<string, { id: string; revision: string }>;
    loanTypes: Record<string, string>;
    payrollPreview?: {
        mode: 'LOCAL_DEMO';
        sourceRef: string;
        employeeRef: string;
        unit: string;
        authoritative: false;
        inputs: Record<string, string>;
    } | null;
    synthetic: true;
    financialExecution: false;
    hr?: {
        profile: import('../app/foundation/ui/personnel-presentation').PersonnelProfile;
        manager: { personRef: string; fullName: string } | null;
    } | null;
    hrEmployee?: DemoIdentity['hr'];
    hrUnavailable?: boolean;
}
const labels: Record<string, string> = {
    '/dashboard': 'میز کار من',
    '/loan/applications': 'درخواست‌ها و پیگیری',
    '/loan/applications/drafts': 'پیش‌نویس‌های من',
    '/loan/applications/new-draft': 'پیش‌نویس جدید',
    '/loan/applications/guarantees': 'درخواست‌های ضمانت من',
    '/loan/applications/manager': 'کارتابل مدیر مستقیم',
    '/loan/applications/readiness': 'صلاحیت و آمادگی',
    '/loan/applications/evidence': 'مدارک و استعلام‌ها',
    '/loan/applications/collateral': 'ملک و ارزیابی',
    '/loan/configuration/loan-groups': 'گروه‌های وام',
    '/loan/configuration/loan-types': 'انواع وام',
    '/loan/configuration/loan-policies': 'نسخه‌های قوانین',
    '/loan/configuration/formula-definitions': 'تعریف فرمول',
    '/loan/configuration/review-cases': 'کارتابل بازبینی',
};
@Injectable({ providedIn: 'root' })
export class DemoSession implements OnDestroy {
    readonly current = new BehaviorSubject<DemoIdentity | null>(null);
    error = '';
    private reload = (event: StorageEvent) => {
        if (event.key !== 'loan-local-demo-persona-change') return;
        if (this.edits.active?.dirty || this.edits.active?.pending) this.identityChange.blocked = true;
        else location.reload();
    };
    constructor(
        private http: HttpClient,
        private edits: UnsavedChanges,
        public identityChange: DemoIdentityChange,
    ) {
        window.addEventListener('storage', this.reload);
    }
    title(path: string) {
        return labels[path] ?? 'خدمت دمو';
    }
    private assert() {
        if (environment.production || environment.name !== 'local-demo' || location.hostname !== '127.0.0.1')
            throw Error('LOCAL_DEMO_FRONTEND_REFUSED');
    }
    async refresh() {
        this.assert();
        try {
            const health = await firstValueFrom(this.http.get<any>('/api/local-demo/health'));
            if (!health.demo || health.nodeEnvironment !== 'development') throw Error('NOT_A_DEMO_BACKEND');
            const s = await firstValueFrom(this.http.get<DemoIdentity>('/api/local-demo/session'));
            if (!s.synthetic || s.financialExecution !== false || !Array.isArray(s.allowedPaths))
                throw Error('INVALID_DEMO_CONTEXT');
            this.current.next(s);
            this.error = '';
            return s;
        } catch (e) {
            this.current.next(null);
            return null;
        }
    }
    personas() {
        this.assert();
        return this.http.get<{ items: { id: string; label: string; scopes: string[] }[] }>('/api/local-demo/personas');
    }
    async select(persona: string) {
        this.assert();
        const s = await firstValueFrom(this.http.post<DemoIdentity>('/api/local-demo/session', { persona }));
        this.current.next(s);
        try {
            localStorage.setItem('loan-local-demo-persona-change', String(Date.now()));
        } catch {}
        return s;
    }
    allowed(path: string) {
        const paths = this.current.value?.allowedPaths ?? [];
        return (
            paths.includes(path) ||
            (/^\/loan\/applications\/drafts\/[a-f0-9-]{36}$/i.test(path) &&
                paths.includes('/loan/applications/drafts')) ||
            (/^\/loan\/configuration\/loan-policies\/[a-f0-9-]{36}\/review$/i.test(path) &&
                paths.includes('/loan/configuration/loan-policies'))
        );
    }
    ngOnDestroy() {
        window.removeEventListener('storage', this.reload);
    }
}
