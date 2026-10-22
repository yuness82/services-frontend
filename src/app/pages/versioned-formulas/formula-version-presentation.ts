import { FormulaDefinition, FormulaVersion } from './formula.client';
export interface FormulaDifference {
    path: string;
    label: string;
    before: string;
    after: string;
    unsupported?: boolean;
}
const text = (v: unknown) =>
    v === undefined ? 'تعریف نشده' : v === null ? 'تهی' : typeof v === 'boolean' ? (v ? 'درست' : 'نادرست') : String(v);
/** Structural comparison only, never evaluates expressions or interprets financial equivalence. */
export function formulaDifferences(before: FormulaDefinition, after: FormulaDefinition): FormulaDifference[] {
    if (
        [before, after].some(
            (d) =>
                d.language !== 'loan-ast-v1' ||
                Object.keys(d).sort().join() !== ['expression', 'language', 'purpose', 'result'].join(),
        )
    )
        return [
            {
                path: 'definition',
                label: 'زبان یا ساختار تعریف پشتیبانی نمی‌شود',
                before: 'بررسی فنی لازم است',
                after: 'مقایسهٔ کامل قابل استنتاج نیست',
                unsupported: true,
            },
        ];
    const result: FormulaDifference[] = [];
    let count = 0;
    const add = (path: string, label: string, a: unknown, b: unknown, unsupported = false) => {
        if (JSON.stringify(a) !== JSON.stringify(b))
            result.push({ path, label, before: text(a), after: text(b), unsupported });
    };
    add('purpose', 'هدف فرمول', before.purpose, after.purpose);
    add('result.type', 'نوع نتیجه', before.result?.type, after.result?.type);
    add('result.unit', 'واحد نتیجه', before.result?.unit, after.result?.unit);
    const visit = (a: any, b: any, path: string, label: string, depth: number) => {
        if (++count > 256 || depth > 24) {
            result.push({
                path,
                label,
                before: 'ساختار طولانی',
                after: 'برای بررسی دقیق به نمای فنی مراجعه کنید',
                unsupported: true,
            });
            return;
        }
        const kinds = ['literal', 'variable', 'formula', 'binary', 'function', 'if'];
        const fields: Record<string, string[]> = {
            literal: ['kind', 'type', 'unit', 'value'],
            variable: ['kind', 'id'],
            formula: ['kind', 'id', 'revision'],
            binary: ['kind', 'op', 'left', 'right'],
            function: ['kind', 'name', 'args'],
            if: ['kind', 'condition', 'then', 'else'],
        };
        if (
            !a ||
            !b ||
            !kinds.includes(a.kind) ||
            !kinds.includes(b.kind) ||
            [a, b].some((n) => Object.keys(n).sort().join() !== fields[n.kind]?.slice().sort().join())
        ) {
            result.push({
                path,
                label,
                before: 'ساختار ناشناخته یا افزوده/حذف‌شده',
                after: 'بررسی snapshot فنی لازم است',
                unsupported: true,
            });
            return;
        }
        if (a.kind !== b.kind) {
            add(path, label + ' · نوع بخش', a.kind, b.kind);
            return;
        }
        if (a.kind === 'literal') {
            for (const k of ['value', 'unit', 'type'])
                add(
                    path + '.' + k,
                    label + ' · ' + ({ value: 'مقدار ثابت', unit: 'واحد', type: 'نوع' } as any)[k],
                    a[k],
                    b[k],
                );
        }
        if (a.kind === 'variable') add(path + '.id', label + ' · متغیر', a.id, b.id);
        if (a.kind === 'formula') {
            add(path + '.id', label + ' · هویت مرجع', a.id, b.id);
            add(path + '.revision', label + ' · بازبینی دقیق مرجع', a.revision, b.revision);
        }
        if (a.kind === 'binary') {
            add(path + '.op', label + ' · عملگر', a.op, b.op);
            visit(a.left, b.left, path + '.left', label + ' / عبارت اول', depth + 1);
            visit(a.right, b.right, path + '.right', label + ' / عبارت دوم', depth + 1);
        }
        if (a.kind === 'if')
            for (const [k, l] of [
                ['condition', 'شرط'],
                ['then', 'نتیجه درست'],
                ['else', 'نتیجه نادرست'],
            ])
                visit(a[k], b[k], path + '.' + k, label + ' / ' + l, depth + 1);
        if (a.kind === 'function') {
            add(path + '.name', label + ' · تابع', a.name, b.name);
            if (!Array.isArray(a.args) || !Array.isArray(b.args)) {
                add(path, label + ' · ورودی نامعتبر', JSON.stringify(a), JSON.stringify(b), true);
                return;
            }
            for (let i = 0; i < Math.max(a.args.length, b.args.length); i++)
                visit(a.args[i], b.args[i], path + '.args.' + i, label + ' / ورودی ' + (i + 1), depth + 1);
        }
    };
    visit(before.expression, after.expression, 'expression', 'عبارت', 0);
    return result;
}
export const versionKey = (v: Pick<FormulaVersion, 'id' | 'revision'>) => v.id + '@' + v.revision;
export function historySnapshots(history: any[]): FormulaVersion[] {
    const unique = new Map<string, FormulaVersion>();
    for (const event of history) {
        const r = event.result;
        for (const v of [r?.definition ? r : null, r?.formulaSnapshot, ...(r?.dependencySnapshots ?? [])])
            if (v?.id && v?.revision && v?.definition) unique.set(versionKey(v), v);
    }
    return [...unique.values()];
}
