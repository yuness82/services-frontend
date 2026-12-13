import { HttpClientModule, HTTP_INTERCEPTORS, HttpHandler, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { MenuService } from '../../layout/menu/app.menu.service';
import { WORKFLOW_API_URL } from './workflow.client';
import { WorkflowComponent } from './workflow.component';

// Only the explicitly launched local Nest/PostgreSQL fixture supplies these arguments.
describe('workflow designer with isolated PostgreSQL', () => {
    for (const width of [1440, 390]) {
        it(
            'edits, validates, persists and reloads through the UI at ' + width,
            async () => {
                const [port, access] = (window as any).__karma__.config.args;
                if (!/^\d+$/.test(port) || !access) throw Error('Isolated backend required');
                const origin = 'http://127.0.0.1:' + port;
                const fixtureAccess = {
                    intercept: (req: HttpRequest<unknown>, next: HttpHandler) => {
                        if (!req.url.startsWith(origin + '/workflow-templates'))
                            throw Error('Unexpected API origin');
                        return next.handle(req.clone({ setHeaders: { 'x-fixture-access': access } }));
                    },
                };
                const bridge = async (path: string) => {
                    const r = await fetch('http://127.0.0.1:63843/' + path);
                    if (!r.ok) throw Error('Capture failed');
                };
                await bridge('viewport?width=' + width);
                await TestBed.configureTestingModule({
                    imports: [WorkflowComponent, RouterTestingModule, HttpClientModule, NoopAnimationsModule],
                    providers: [
                        { provide: MenuService, useValue: { getCurrentMenu: () => of([]) } },
                        { provide: WORKFLOW_API_URL, useValue: origin + '/workflow-templates' },
                        { provide: HTTP_INTERCEPTORS, useValue: fixtureAccess, multi: true },
                    ],
                }).compileComponents();
                document.documentElement.dir = 'rtl';
                document.documentElement.lang = 'fa';
                if (!document.getElementById('m3-theme')) {
                    const link = document.createElement('link');
                    link.id = 'm3-theme';
                    link.rel = 'stylesheet';
                    link.href = '/assets/layout/styles/theme/lara-light-indigo/theme.css';
                    await new Promise<void>((ok, fail) => {
                        link.onload = () => ok();
                        link.onerror = fail;
                        document.head.append(link);
                    });
                }
                const f = TestBed.createComponent(WorkflowComponent),
                    root = f.nativeElement as HTMLElement,
                    c = f.componentInstance;
                Object.assign(root.style, {
                    position: 'fixed',
                    inset: 0,
                    overflow: 'auto',
                    background: 'var(--surface-ground)',
                    padding: width === 390 ? '12px' : '30px',
                });
                const sync = async () => {
                    f.detectChanges();
                    await f.whenStable();
                    f.detectChanges();
                    await f.whenStable();
                };
                const click = async (el: HTMLElement) => {
                    expect(el).toBeTruthy();
                    el.click();
                    await sync();
                };
                const button = (name: string) =>
                    Array.from(root.querySelectorAll('button')).find((b) => b.textContent.trim() === name)!;
                const field = async (el: HTMLInputElement, value: string) => {
                    el.value = value;
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                    await sync();
                };
                const select = async (index: number, text: string) => {
                    await click(
                        root.querySelectorAll<HTMLElement>('.properties p-dropdown .p-dropdown-trigger')[
                            index
                        ],
                    );
                    const option = Array.from(root.querySelectorAll<HTMLElement>('.p-dropdown-item')).find(
                        (o) => o.textContent.trim() === text,
                    );
                    await click(option!);
                };
                const tree = async (title: string) => {
                    const find = (name: string) =>
                        Array.from(
                            root.querySelectorAll<HTMLElement>('aja-organ-tree .p-treenode-label'),
                        ).find((x) => x.textContent.trim() === name);
                    for (const parent of ['شرکت الف', 'اداری']) {
                        if (find(title)) break;
                        const node = find(parent)?.closest('.p-treenode-content');
                        if (node?.parentElement?.getAttribute('aria-expanded') !== 'true')
                            await click(node!.querySelector('.p-tree-toggler')!);
                    }
                    await click(find(title)!);
                };
                const capture = async (name: string) => {
                    root.scrollTop = 0;
                    await document.fonts.ready;
                    await new Promise<void>((r) =>
                        requestAnimationFrame(() => requestAnimationFrame(() => r())),
                    );
                    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
                    await bridge('capture?name=' + name + (width === 390 ? '-mobile' : '-desktop'));
                };
                await sync();
                expect(c.error).toBe('');
                const banner = document.createElement('p');
                banner.textContent = 'آزمون مرورگر با پایگاه ایزوله · شرکت الف · پیش‌نویس منتشرنشده';
                root.prepend(banner);
                await click(button('ایجاد الگو'));
                const inputs = root.querySelectorAll<HTMLInputElement>('details .fields input[pInputText]');
                const name = 'مسیر آزمایشی شرکت الف ' + width;
                await field(inputs[0], name);
                await field(inputs[1], 'بررسی درخواست تسهیلات');
                await click(button('اعتبارسنجی'));
                expect(root.querySelector('.warn li')).toBeTruthy();
                await capture('validation');
                await click(button('افزودن مرحله'));
                await field(root.querySelector('.properties input[pInputText]')!, 'ثبت درخواست');
                await tree('اداره وام');
                await select(1, 'اقدامگر');
                expect(c.current!.postId).toBe(1);
                expect(c.binding(c.current!).priority).toBe(2);
                await click(button('افزودن مرحله'));
                await field(root.querySelector('.properties input[pInputText]')!, 'تأیید نهایی');
                await select(0, 'تأیید نهایی');
                await tree('مدیریت');
                await select(1, 'فرمانده');
                await click(button('اعتبارسنجی'));
                expect(c.validation).toEqual([]);
                const ids = c.d.steps.map((s) => s.id);
                spyOn(window, 'confirm').and.returnValue(true);
                await click(root.querySelector('[aria-label="درج مرحله بعد"]')!);
                await click(root.querySelectorAll<HTMLElement>('[aria-label="حذف مرحله"]')[1]);
                expect(c.d.steps.map((s) => s.id)).toEqual(ids);
                await click(button('ذخیره پیش‌نویس'));
                expect(c.error).toBe('');
                expect(c.base?.revision).toBe(1);
                expect(c.dirty).toBeFalse();
                const id = c.id;
                await click(button('فهرست الگوها'));
                expect(c.rows.some((r) => r.id === id)).toBeTrue();
                await capture('saved-list');
                const row = Array.from(root.querySelectorAll('tbody tr')).find((r) =>
                    r.textContent.includes(name),
                );
                await click(row!.querySelector('button')!);
                expect(c.id).toBe(id);
                expect(c.d.steps.map((s) => s.id)).toEqual(ids);
                await field(root.querySelector('.properties input[pInputText]')!, 'بازبینی مرحله آغاز');
                await click(button('ذخیره پیش‌نویس'));
                expect(c.base?.revision).toBe(2);
                await click(button('ایجاد نسخه جدید'));
                expect(c.base?.version).toBe(2);
                await click(button('تاریخچه'));
                expect(c.history?.length).toBe(3);
                await click(root.querySelectorAll<HTMLElement>('.revision')[2]);
                expect(c.historical).toBeTrue();
                expect(c.d.steps[0].title).toBe('ثبت درخواست');
                expect(c.base?.revision).toBe(1);
            },
            60000,
        );
    }
});
