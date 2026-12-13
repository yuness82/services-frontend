import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { ApplicationPeople, PersonnelPresentation } from '../app/foundation/ui/personnel-presentation';
import { DemoSession } from './demo-session';
@Injectable()
export class DemoPersonnel implements PersonnelPresentation {
    constructor(
        private http: HttpClient,
        private session: DemoSession,
    ) {}
    own() {
        return this.session.current.pipe(
            map((s) =>
                s?.hrEmployee?.profile
                    ? ({
                          employee: s.hrEmployee.profile,
                          beneficiary: s.subject?.beneficiaryKind === 'dependent' ? (s.hr?.profile ?? null) : null,
                          manager: s.hrEmployee.manager,
                          guarantors: {},
                          synthetic: true,
                      } as ApplicationPeople)
                    : null,
            ),
        );
    }
    application(id: string) {
        return this.http.get<ApplicationPeople>('/api/local-demo/application-context/' + encodeURIComponent(id));
    }
    candidates() {
        return this.http
            .get<{ candidates: { reference: string; label: string; unit: string }[] }>(
                '/api/local-demo/guarantor-candidate',
            )
            .pipe(map((r) => r.candidates));
    }
}
