import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { MenuService } from '../../layout/menu/app.menu.service';
import { WorkflowComponent } from './workflow.component';

const units = [
    { id: 1, parentId: null, title: 'شرکت الف' },
    { id: 2, parentId: 1, title: 'معاونت اداری' },
    { id: 3, parentId: 2, title: 'اداره وام' },
    { id: 4, parentId: 1, title: 'مدیریت' },
];
const posts = [
    { id: 1, title: 'اقدامگر', priority: 2 },
    { id: 2, title: 'رئیس اداره', priority: 1 },
    { id: 3, title: 'جانشین', priority: null },
    { id: 4, title: 'فرمانده', priority: null },
    { id: 5, title: 'کارشناس', priority: 3 },
    { id: 6, title: 'مدیر', priority: 3 },
];
async function bridge(command: string) {
    const res = await fetch('http://127.0.0.1:63843/' + command);
    if (!res.ok) throw Error('Capture ' + res.status);
}
describe('isolated Persian workflow designer in the browser', () => {
    it('keeps templates available when the directory is unavailable',async()=>{
        await TestBed.configureTestingModule({imports:[WorkflowComponent,HttpClientTestingModule,RouterTestingModule,NoopAnimationsModule],
            providers:[{provide:MenuService,useValue:{getCurrentMenu:()=>of([])}}]}).compileComponents();
        const f=TestBed.createComponent(WorkflowComponent), http=TestBed.inject(HttpTestingController);
        f.detectChanges();
        http.expectOne(r=>r.url.endsWith('workflow-templates')).flush([]);
        http.expectOne(r=>r.url.endsWith('/options')).flush(null,{status:503,statusText:'Directory unavailable'});
        await f.whenStable();f.detectChanges();
        expect(f.nativeElement.querySelector('aja-dynamic-table')).toBeTruthy();
        expect(f.nativeElement.querySelector('.warn').textContent).toContain('فهرست واحدها');
        f.componentInstance.create();f.detectChanges();
        expect(f.componentInstance.screen).toBe('editor');http.verify();
    });
    beforeAll(async () => {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'fa';
        const theme = document.createElement('link');
        theme.rel = 'stylesheet';
        theme.href = '/assets/layout/styles/theme/lara-light-indigo/theme.css';
        await new Promise<void>((done, fail) => {
            theme.onload = () => done();
            theme.onerror = fail;
            document.head.appendChild(theme);
        });
    });
    for (const width of [1440, 768, 390])
        for (const seq of [
            [1, 2],
            [1, 2, 3, 4],
            [1, 5, 2, 6, 3, 4],
            [1, 5, 2, 6, 3, 2, 3, 4],
        ]) {
            it(
                'designs ' + seq.length + ' ordered steps at ' + width,
                async () => {
                    await bridge('viewport?width=' + width);
                    await TestBed.configureTestingModule({
                        imports: [
                            WorkflowComponent,
                            HttpClientTestingModule,
                            RouterTestingModule,
                            NoopAnimationsModule,
                        ],
                        providers: [{ provide: MenuService, useValue: { getCurrentMenu: () => of([]) } }],
                    }).compileComponents();
                    const f = TestBed.createComponent(WorkflowComponent),
                        c = f.componentInstance,
                        http = TestBed.inject(HttpTestingController);
                    f.detectChanges();
                    http.expectOne((r) => r.url.endsWith('workflow-templates')).flush([]);
                    http.expectOne((r) => r.url.endsWith('/options')).flush({
                        units,
                        types: [],
                        policies: [],
                    });
                    await f.whenStable();
                    f.detectChanges();
                    const root = f.nativeElement as HTMLElement;
                    Object.assign(root.style, {
                        position: 'fixed',
                        inset: 0,
                        display: 'block',
                        overflow: 'auto',
                        background: 'var(--surface-ground)',
                        padding: width < 600 ? '12px' : '30px',
                    });
                    const button = (label: string) =>
                        Array.from(root.querySelectorAll('button')).find(
                            (b) => b.textContent.trim() === label,
                        )!;
                    button('ایجاد الگو').click();
                    f.detectChanges();
                    c.d.name = 'مسیر تأیید تسهیلات شرکت الف';
                    c.d.purpose = 'بررسی درخواست وام';
                    for (const [i, postId] of seq.entries()) {
                        button('افزودن مرحله').click();
                        f.detectChanges();
                        const s = c.current!;
                        const unit = [1, 2, 5].includes(postId) ? 3 : 4;
                        c.unit(s, c.nodes.get(unit)!);
                        http.match((r) => r.url.endsWith('/posts')).forEach((r) =>
                            r.flush(posts.filter((p) => (unit === 3) === [1, 2, 5].includes(p.id))),
                        );
                        await f.whenStable();
                        s.postId = postId;
                        s.title = posts[postId - 1].title;
                        s.action = i === 0 ? 'initiate' : i === seq.length - 1 ? 'final' : 'approve';
                        s.signature = i === seq.length - 1;
                        s.returnToStart = i > 0;
                        s.reject = i > 0;
                        c.changed();
                        f.detectChanges();
                    }
                    const ids = c.d.steps.map((s) => s.id);
                    (
                        root.querySelectorAll('button[aria-label="انتقال به بالا"]')[1] as HTMLButtonElement
                    ).click();
                    f.detectChanges();
                    expect(c.d.steps[0].id).toBe(ids[1]);
                    (root.querySelector('button[aria-label="انتقال به پایین"]') as HTMLButtonElement).click();
                    f.detectChanges();
                    expect(c.d.steps.map((s) => s.id)).toEqual(ids);
                    expect(c.d.steps.map((s) => s.next)).toEqual([...ids.slice(1), null]);
                    c.select(c.d.steps[0]);
                    f.detectChanges();
                    await f.whenStable();
                    f.detectChanges();
                    const details = root.querySelector('details');
                    if (details) details.open = false;
                    const banner = document.createElement('p');
                    banner.textContent = 'پیش‌نمایش آزمایشی شرکت الف · منتشر نشده';
                    Object.assign(banner.style, { color: 'var(--text-color-secondary)', fontWeight: 'bold' });
                    root.prepend(banner);
                    expect(root.querySelectorAll('.timeline li').length).toBe(seq.length);
                    expect(root.querySelector('aja-organ-tree')).toBeTruthy();
                    if (seq.length === 4)
                        expect(c.d.steps.slice(0, 2).map((s) => c.binding(s).priority)).toEqual([2, 1]);
                    await document.fonts.ready;
                    await new Promise<void>((r) =>
                        requestAnimationFrame(() => requestAnimationFrame(() => r())),
                    );
                    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
                    expect(window.innerWidth).toBe(width);
                    const size = width === 390 ? 'mobile' : width === 768 ? 'tablet' : 'desktop',
                        length =
                            seq.length === 2
                                ? 'short'
                                : seq.length === 4
                                  ? 'owner'
                                  : seq.length === 6
                                    ? 'long'
                                    : 'extended';
                    await bridge('capture?name=designer-' + length + '-' + size);
                    button('پیش‌نمایش مسیر').click();
                    f.detectChanges();
                    expect(root.querySelector('.properties')).toBeNull();
                    if (seq.length === 4) await bridge('capture?name=preview-owner-' + size);
                    http.verify();
                },
                40000,
            );
        }
});
