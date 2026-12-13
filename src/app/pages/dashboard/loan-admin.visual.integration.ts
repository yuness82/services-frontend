import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { DashboardComponent } from './dashboard.component';
import { CatalogComponent } from '../loan-catalog/catalog.component';
import { DebtCodesComponent } from '../loan-catalog/debt-codes.component';
import { PolicyComponent } from '../loan-policies/policy.component';
import { FormulaComponent } from '../versioned-formulas/formula.component';
import { MenuService } from '../../layout/menu/app.menu.service';

// This suite runs only under Karma. It never sends requests to application infrastructure.
const group = {id:'fixture-group',code:'G01',title:'خدمات رفاهی',active:true,revision:'1'};
const loanType = {id:'fixture-type',code:'T01',title:'وام رفاهی نمونه',active:true,revision:'1',groupId:group.id,debtCodeRef:'fixture-debt'};
const debt = {ref:'fixture-debt',code:'D01',title:'بدهی رفاهی نمونه'};
const links = [
    {link:'/loan/configuration/loan-groups',title:'گروه‌های وام'},
    {link:'/loan/configuration/loan-types',title:'انواع وام'},
    {link:'/loan/configuration/loan-policies',title:'سیاست‌های وام'},
    {link:'/loan/configuration/formula-definitions',title:'فرمول‌ها'},
    {link:'/loan/configuration/review-cases',title:'بررسی فنی'},
];
const views = [
    {name:'dashboard', component: DashboardComponent},
    {name:'groups', component: CatalogComponent}, {name:'group-form', component: CatalogComponent},
    {name:'types', component: CatalogComponent}, {name:'type-form', component: CatalogComponent},
    {name:'debt-codes', component: DebtCodesComponent},
    {name:'policy-editor', component: PolicyComponent}, {name:'formulas', component: FormulaComponent},
];

async function bridge(command: string) {
    const r = await fetch('http://127.0.0.1:63843/' + command);
    if (!r.ok) throw new Error('Visual evidence request failed: ' + r.status);
}

function completeReads(http: HttpTestingController) {
    for (const request of http.match(() => true)) {
        expect(request.request.method).toBe('GET');
        const path = new URL(request.request.url, location.href).pathname;
        const page = (items: unknown[]) => ({items, limit:20, offset:0, hasMore:false});
        if (path.endsWith('/loan-catalog/groups')) request.flush(page([group]));
        else if (path.endsWith('/loan-catalog/types')) request.flush(page([loanType]));
        else if (path.endsWith('/loan-catalog/debt-codes')) request.flush([debt]);
        else if (path.endsWith('/loan-catalog/groups/' + group.id)) request.flush(group);
        else if (path.endsWith('/loan-policies/fields')) request.flush({
            fields:[{key:'fixedAmount',label:'مبلغ ثابت',line:128,shape:'decimal'}], activationGates:[],
        });
        else if (path.endsWith('/formula-definitions/catalog')) request.flush({variables:[],purposes:['total-loan']});
        else if (path.endsWith('/formula-definitions') || path.endsWith('/loan-policies')) request.flush(page([]));
        else throw new Error('Unexpected fixture read: ' + path);
    }
}

describe('RTL loan administration presentation fixtures', () => {
    beforeAll(async () => {
        document.documentElement.dir='rtl';
        document.documentElement.lang='fa';
        const theme=document.createElement('link');
        theme.rel='stylesheet';
        theme.href='/assets/layout/styles/theme/lara-light-indigo/theme.css';
        await new Promise<void>((resolve,reject) => {
            theme.onload=()=>resolve();theme.onerror=()=>reject(Error('PrimeNG theme unavailable'));
            document.head.appendChild(theme);
        });
    });
    for (const view of views) {
        for (const width of [1440,390]) {
            it('captures ' + view.name + ' at ' + width, async () => {
                await bridge('viewport?width=' + width);
                await TestBed.configureTestingModule({
                    imports:[view.component, HttpClientTestingModule, RouterTestingModule],
                    providers:[{provide:MenuService,useValue:{getCurrentMenu:()=>of(links)}}],
                }).compileComponents();
                const isType = view.name === 'types' || view.name === 'type-form';
                TestBed.inject(ActivatedRoute).data = of({catalogKind: isType ? 'types' : 'groups'});
                const f: ComponentFixture<any> = TestBed.createComponent<any>(view.component);
                const http = TestBed.inject(HttpTestingController);
                f.detectChanges();
                completeReads(http);
                f.detectChanges();
                if (view.name.endsWith('-form')) {
                    const create: HTMLButtonElement = f.nativeElement.querySelector('.admin-toolbar button');
                    expect(create.disabled).toBeFalse();
                    create.click();
                } else if (view.name === 'policy-editor') {
                    f.componentInstance.loanTypeId = loanType.id;
                    f.componentInstance.newDraft();
                }
                f.detectChanges();
                completeReads(http);
                await f.whenStable();
                f.detectChanges();
                const root = f.nativeElement as HTMLElement;
                root.classList.add('loan-shell');
                Object.assign(root.style,{position:'fixed',inset:'0',display:'block',overflow:'auto',
                    background:'var(--surface-ground)',padding:width<600?'12px':'32px'});
                const banner=document.createElement('div');
                banner.textContent='پیش‌نمایش رابط با دادهٔ آزمایشی';
                Object.assign(banner.style,{position:'sticky',top:'0',zIndex:'8',width:'fit-content',
                    marginInlineStart:'auto',marginBottom:'.6rem',padding:'.3rem .8rem',borderRadius:'.45rem',
                    background:'#184e4e',color:'white',fontSize:'.85rem'});
                root.prepend(banner);
                const focus = view.name.endsWith('-form') ? '#catalog-editor-heading' :
                    view.name === 'policy-editor' ? '#policy-editor-heading' : undefined;
                if (focus) {
                    const heading=root.querySelector<HTMLElement>(focus);
                    expect(heading).withContext(view.name).toBeTruthy();
                    root.scrollTop = 0;
                }
                await document.fonts.ready;
                await new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
                expect(window.innerWidth).toBe(width);
                expect(root.querySelector('h1')).toBeTruthy();
                expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth+1);
                await bridge('capture?name=' + view.name + (width===390?'-mobile':'-desktop'));
                http.verify();
            }, 30000);
        }
    }
});