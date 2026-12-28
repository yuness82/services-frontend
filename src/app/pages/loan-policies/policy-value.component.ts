import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, forwardRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReferenceUiModule } from '../../shared/reference-ui.module';
import catalog from './policy-ui.catalog.json';
export interface PolicyNode {
    kind: 'text' | 'decimal' | 'integer' | 'boolean' | 'choice' | 'object' | 'array';
    label?: string;
    choices?: { value: string; label: string }[];
    fields?: Record<string, PolicyNode>;
    optional?: string[];
    item?: PolicyNode;
}
const text: PolicyNode = { kind: 'text' },
    decimal: PolicyNode = { kind: 'decimal' },
    integer: PolicyNode = { kind: 'integer' },
    boolean: PolicyNode = { kind: 'boolean' };
const object = (fields: Record<string, PolicyNode>, optional: string[] = []): PolicyNode => ({
    kind: 'object',
    fields,
    optional,
});
const array = (item: PolicyNode): PolicyNode => ({ kind: 'array', item });
const named = (n: PolicyNode, label: string): PolicyNode => ({ ...n, label });
const options = (values: string[], labels: string[]): PolicyNode => ({
    kind: 'choice',
    choices: values.map((value, i) => ({ value, label: labels[i] })),
});
export const PURPOSE_LABELS: Record<string, string> = Object.fromEntries(
    [
        'total-loan',
        'repayment-capacity',
        'total-insurance',
        'total-interest',
        'total-fee',
        'first-principal',
        'principal-installment',
        'first-insurance',
        'insurance-installment',
        'first-interest',
        'interest-installment',
        'first-fee',
        'fee-installment',
        'installment',
        'first-installment',
        'interest-fee-coefficient',
        'repayment-duration',
        'period-duration',
    ].map((p, i) => [
        p,
        [
            'مبلغ کل وام',
            'توان بازپرداخت',
            'کل بیمه',
            'کل سود',
            'کل کارمزد',
            'اصل قسط اول',
            'اصل قسط',
            'بیمه قسط اول',
            'بیمه قسط',
            'سود قسط اول',
            'سود قسط',
            'کارمزد قسط اول',
            'کارمزد قسط',
            'کل قسط',
            'کل قسط اول',
            'ضریب سود و کارمزد',
            'مدت بازپرداخت',
            'مدت دوره تقسیط',
        ][i],
    ]),
);
const component = options(['principal', 'interest', 'fee'], ['اصل', 'سود', 'کارمزد']);
const reference = object({ id: named(text, 'مرجع نسخه موجود'), revision: named(text, 'بازنگری مرجع') });
const money = object({ value: named(decimal, 'مقدار دقیق'), unit: named(text, 'واحد صریح') });
const formula = object({
    purpose: named(options(Object.keys(PURPOSE_LABELS), Object.values(PURPOSE_LABELS)), 'کاربرد فرمول'),
    reference: named(reference, 'نسخه فرمول'),
});
const shapes: Record<string, PolicyNode> = {
    text,
    integer,
    boolean,
    decimal: money,
    reference,
    refs: array(named(text, 'مرجع موجود؛ نیازمند تأیید سرویس')),
    components: array(component),
    months: array(
        object({ month: named(integer, 'شماره ماه (۱ تا ۱۲)'), deductOverdue: named(boolean, 'کسر معوق در این ماه') }),
    ),
    tiers: array(
        object({
            from: named(decimal, 'مبلغ از (ریال)'),
            to: named(decimal, 'مبلغ تا (ریال)'),
            rate: named(decimal, 'نرخ (درصد)'),
        }),
    ),
    limits: array(
        object({
            subjectRef: named(text, 'مرجع گروه جنسیت'),
            maximumAge: named(decimal, 'سقف سن؛ سال'),
            maximumServiceYears: named(decimal, 'سقف سنوات؛ سال'),
        }),
    ),
    periods: array(
        object(
            {
                months: named(integer, 'مدت دوره؛ ماه'),
                durationFormula: named(reference, 'فرمول مدت دوره'),
                growthRate: named(money, 'نرخ رشد قسط و واحد'),
                formulas: named(array(formula), 'فرمول اجزای قسط'),
            },
            ['months', 'durationFormula'],
        ),
    ),
    guarantors: array(
        object({
            ageFrom: named(decimal, 'سن از؛ سال'),
            ageTo: named(decimal, 'سن تا؛ سال'),
            serviceFrom: named(decimal, 'سنوات از؛ سال'),
            serviceTo: named(decimal, 'سنوات تا؛ سال'),
            count: named(integer, 'تعداد ضامن'),
        }),
    ),
    accounting: array(
        object({
            purposeRef: named(text, 'مرجع کاربرد حسابداری'),
            accountRef: named(text, 'مرجع سرفصل'),
            component: named(component, 'جزء قسط'),
            yearRef: named(text, 'مرجع سال'),
        }),
    ),
    documents: array(
        object({ documentTypeRef: named(text, 'مرجع نوع مدرک'), required: named(boolean, 'الزام دریافت مدرک') }),
    ),
    formulas: array(formula),
};
const choiceLabels: Record<string, string> = {
    single: 'تک‌مرحله‌ای',
    multiple: 'چندمرحله‌ای',
    central: 'متمرکز',
    regional: 'یگانی',
    fixed: 'ثابت',
    formula: 'بر اساس فرمول',
    percentage: 'درصدی',
    'single-period': 'یک دوره',
    'multiple-periods': 'چند دوره',
    uniform: 'یکنواخت',
    'first-and-year-start': 'ابتدا و شروع سال',
    'first-and-anniversary': 'ابتدا و سالگرد',
    proportional: 'به نسبت',
    priority: 'با اولویت',
    once: 'یکجا',
    installments: 'اقساطی',
};
export function policyNode(shape: string): PolicyNode {
    return (
        shapes[shape] ??
        options(
            shape.split('|'),
            shape.split('|').map((v) => choiceLabels[v] ?? v),
        )
    );
}
export function emptyPolicyValue(node: PolicyNode): any {
    return node.kind === 'array'
        ? []
        : node.kind === 'object'
          ? Object.fromEntries(
                Object.entries(node.fields!)
                    .filter(([k]) => !node.optional?.includes(k))
                    .map(([k, n]) => [k, emptyPolicyValue(n)]),
            )
          : node.kind === 'boolean'
            ? null
            : '';
}
/** Input-shape checks only. Server validation remains authoritative; no eligibility or financial policy. */
export function nodeIssues(node: PolicyNode, value: any, path = ''): string[] {
    const fail = () => [path || 'مقدار'];
    if (value === null || value === undefined) return fail();
    if (node.kind === 'text')
        return typeof value === 'string' && value.length > 0 && value.length <= 1000 && !/[\u0000-\u001f]/.test(value)
            ? []
            : fail();
    if (node.kind === 'decimal')
        return typeof value === 'string' &&
            /^-?\d+(\.\d+)?$/.test(value) &&
            (!value.startsWith('-') || !/[1-9]/.test(value)) &&
            value.replace(/[-.]/g, '').length <= 4096
            ? []
            : fail();
    if (node.kind === 'integer')
        return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? [] : fail();
    if (node.kind === 'boolean') return typeof value === 'boolean' ? [] : fail();
    if (node.kind === 'choice') return node.choices!.some((c) => c.value === value) ? [] : fail();
    if (node.kind === 'array')
        return !Array.isArray(value) || value.length > 200
            ? fail()
            : value.flatMap((v, i) => nodeIssues(node.item!, v, `${path} / ردیف ${i + 1}`));
    if (typeof value !== 'object' || Array.isArray(value)) return fail();
    // Existing period DTO requires exactly one explicit duration source; never silently remove either value.
    if (node.fields?.['months'] && node.fields?.['durationFormula']) {
        const fixed = Object.prototype.hasOwnProperty.call(value, 'months'),
            formula = Object.prototype.hasOwnProperty.call(value, 'durationFormula');
        if (fixed === formula || (fixed && !(typeof value.months === 'number' && value.months > 0))) return fail();
    }
    return [
        ...Object.keys(value)
            .filter((k) => !node.fields![k])
            .map((k) => path + ' / فیلد ناشناخته'),
        ...Object.entries(node.fields!).flatMap(([k, n]) =>
            node.optional?.includes(k) && !(k in value) ? [] : nodeIssues(n, value[k], path + ' / ' + (n.label ?? k)),
        ),
    ];
}
export function formatDecimalInput(raw: unknown): string {
    if (raw === null || raw === undefined) return '';
    const s = String(raw);
    if (!s) return '';
    const dot = s.indexOf('.');
    const intPart = dot >= 0 ? s.slice(0, dot) : s;
    const decPart = dot >= 0 ? s.slice(dot) : '';
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + decPart;
}
export function parseDecimalInput(raw: string): string {
    return (raw ?? '')
        .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
        .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
        .replace(/٫/g, '.')
        .replace(/[,٬،\s]/g, '');
}
const PERSIAN_ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const PERSIAN_TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const PERSIAN_TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const PERSIAN_HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const PERSIAN_SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون', 'کوادریلیون'];
function threeDigitsToPersian(n: number): string {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    const parts: string[] = [];
    if (h) parts.push(PERSIAN_HUNDREDS[h]);
    if (rem >= 10 && rem < 20) {
        parts.push(PERSIAN_TEENS[rem - 10]);
    } else {
        const t = Math.floor(rem / 10);
        const o = rem % 10;
        if (t) parts.push(PERSIAN_TENS[t]);
        if (o) parts.push(PERSIAN_ONES[o]);
    }
    return parts.join(' و ');
}
export function numberToPersianWords(raw: unknown): string {
    if (raw === null || raw === undefined) return '';
    const cleaned = parseDecimalInput(String(raw)).split('.')[0];
    if (!/^\d+$/.test(cleaned)) return '';
    const normalized = cleaned.replace(/^0+(?=\d)/, '');
    if (normalized === '0') return 'صفر';
    const chunks: string[] = [];
    let scaleIndex = 0;
    for (let i = normalized.length; i > 0; i -= 3) {
        const start = Math.max(0, i - 3);
        const group = Number(normalized.slice(start, i));
        if (group > 0) {
            const words = threeDigitsToPersian(group);
            const scale = PERSIAN_SCALES[scaleIndex] ?? '';
            chunks.unshift(scale ? `${words} ${scale}` : words);
        }
        scaleIndex++;
    }
    return chunks.join(' و ');
}
export const POLICY_UI_CATALOG = catalog;
@Component({
    selector: 'loan-policy-value',
    standalone: true,
    imports: [ReferenceUiModule, CommonModule, FormsModule, forwardRef(() => PolicyValueComponent)],
    templateUrl: './policy-value.component.html',
    styleUrls: ['./policy-editor.scss'],
})
export class PolicyValueComponent {
    readonly optionalChoices = [
        { label: 'تعریف نشده', value: false },
        { label: 'تعریف', value: true },
    ];
    get valueChoices() {
        return this.node.kind==='boolean' ? [{value:null,label:'انتخاب کنید'},{value:true,label:'بله'},{value:false,label:'خیر'}]
            : [{value:'',label:'انتخاب کنید'},...(this.node.choices ?? [])];
    }
    get textChoices(): { value: string; label: string }[] | null {
        const list = this.fieldKey ? this.dynamicChoices?.[this.fieldKey] : undefined;
        return list?.length ? [{ value: '', label: 'انتخاب کنید' }, ...list] : null;
    }
    @Input() node: PolicyNode = text;
    @Input() value: any;
    @Input() path = '';
    @Input() fieldKey = '';
    @Input() dynamicChoices: Record<string, { value: string; label: string }[]> = {};
    @Input() label = 'مقدار';
    @Input() disabled = false;
    @Output() valueChange = new EventEmitter<any>();
    get entries() {
        return Object.entries(this.node.fields ?? {}).map(([key, node]) => ({ key, node }));
    }
    get invalid() {
        return nodeIssues(this.node, this.value).length > 0;
    }
    has(key: string) {
        return !!this.value && Object.prototype.hasOwnProperty.call(this.value, key);
    }
    set(key: string, value: any) {
        this.valueChange.emit({ ...this.value, [key]: value });
    }
    optional(key: string, enabled: boolean) {
        const value = { ...this.value };
        if (enabled) value[key] = emptyPolicyValue(this.node.fields![key]);
        else delete value[key];
        this.valueChange.emit(value);
    }
    rows(): any[] {
        return Array.isArray(this.value) ? this.value : [];
    }
    row(index: number, value: any) {
        this.valueChange.emit(this.rows().map((v, i) => (i === index ? value : v)));
    }
    add() {
        if (this.rows().length < 200) this.valueChange.emit([...this.rows(), emptyPolicyValue(this.node.item!)]);
    }
    remove(index: number) {
        if (window.confirm('این ردیف از پیش‌نویس محلی کنار گذاشته شود؟ سابقه نسخه‌های ذخیره‌شده حفظ می‌شود.'))
            this.valueChange.emit(this.rows().filter((_, i) => i !== index));
    }
    move(index: number, delta: number) {
        const rows = [...this.rows()],
            next = index + delta;
        if (next < 0 || next >= rows.length) return;
        [rows[index], rows[next]] = [rows[next], rows[index]];
        this.valueChange.emit(rows);
    }
    formatDecimal(value: unknown): string {
        return formatDecimalInput(value);
    }
    emitDecimal(el: HTMLInputElement) {
        const parsed = parseDecimalInput(el.value);
        el.value = formatDecimalInput(parsed);
        this.valueChange.emit(parsed);
    }
    number(value: string) {
        this.valueChange.emit(
            value === '' ? null : /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : value,
        );
    }
    track(index: number) {
        return index;
    }
    trackEntry(_index: number, entry: { key: string }) {
        return entry.key;
    }
}
