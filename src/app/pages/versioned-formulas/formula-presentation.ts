import { FormulaNode, FormulaVariable, FormulaVersion } from './formula.client';

/** Presentation/input syntax only. Server remains the type/unit/dependency validator and sole evaluator. */
export const decimalInputValid = (v: unknown): v is string =>
    typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) && v.replace(/[-.]/g, '').length <= 4096;
export const unitLabel = (u: string) => ({
    scalar: 'عدد بدون واحد', count: 'تعداد', boolean: 'درست / نادرست',
    'money:unspecified': 'مبلغ؛ واحد پول تعیین نشده',
    'rate:unspecified': 'نرخ؛ مبنا تعیین نشده',
    'duration:unspecified': 'مدت؛ واحد زمان تعیین نشده',
}[u] ?? u);
export const originLabel = (o: string) => o === 'internal' ? 'سامانه وام' : o === 'hr-payroll' ? 'منابع انسانی و حقوق' : 'منشأ نامشخص';
export function variableHelp(v: FormulaVariable) {
    return `${v.label}؛ منشأ: ${originLabel(v.origin)}. ${v.availability === 'EXTERNAL_UNAVAILABLE'
        ? 'قرارداد بیرونی این داده در دسترس نیست؛ در آزمایش فقط مقدار مصنوعی وارد کنید.'
        : v.availability === 'SYNTHETIC_ONLY' ? 'فعلاً فقط ورودی مصنوعی برای آزمایش؛ داده رسمی نیست.' : 'وضعیت دسترسی نیازمند بررسی است.'}`;
}
export const operatorLabels: Record<string,string> = {
    '+':'جمع (+)', '-':'تفریق (−)', '*':'ضرب (×)', '/':'تقسیم (÷)', '^':'توان (^)',
    '<':'کوچک‌تر (<)', '>':'بزرگ‌تر (>)', '=':'برابر (=)', '<=':'کوچک‌تر یا برابر (≤)', '>=':'بزرگ‌تر یا برابر (≥)',
};
export function readableExpression(node: FormulaNode, variables: FormulaVariable[], versions: FormulaVersion[] = [], depth = 0): string {
    if (!node || depth > 24) return 'عبارت ناقص یا بیش از حد تو در تو';
    const n:any=node, show=(x:FormulaNode)=>readableExpression(x,variables,versions,depth+1);
    // Isolate each operand: dir=ltr alone still lets Persian text absorb a following number/operator.
    const operand=(x:FormulaNode)=>'\u2068'+show(x)+'\u2069';
    switch(n.kind){
        case 'literal': return n.type==='boolean' ? (n.value===true?'درست':n.value===false?'نادرست':'مقدار منطقی نامعتبر') : (String(n.value||'□'));
        case 'variable': return variables.find(v=>v.id===n.id)?.label ?? '□ متغیر انتخاب‌نشده';
        case 'formula': {const v=versions.find(v=>v.id===n.id&&v.revision===n.revision);return v?`فرمول مرجع، نسخه ${v.version}`:'□ نسخه مرجع در دسترس نیست';}
        case 'binary': return `(${operand(n.left)} ${({'*':'×','/':'÷','-':'−','<=':'≤','>=':'≥'} as any)[n.op]??n.op} ${operand(n.right)})`;
        case 'function': return `${({abs:'قدر مطلق',min:'کمینه',max:'بیشینه'} as any)[n.name]??'تابع نامشخص'}(${(n.args??[]).map(operand).join('، ')})`;
        case 'if': return `اگر ${operand(n.condition)}، آنگاه ${operand(n.then)}، وگرنه ${operand(n.else)}`;
        default:return '□ عبارت پشتیبانی‌نشده';
    }
}
export function expressionInputs(node: FormulaNode, variables: FormulaVariable[], versions: FormulaVersion[]) {
    const ids=new Set<string>(), issues:string[]=[], stack=new Set<string>();let count=0;
    const visit=(n:any,depth:number)=>{
        if(++count>256||depth>24){issues.push('پیچیدگی عبارت از حد فنی فراتر است.');return;}
        if(!n){issues.push('بخشی از عبارت کامل نشده است.');return;}
        if(n.kind==='variable'){if(variables.some(v=>v.id===n.id))ids.add(n.id);else issues.push('متغیر انتخاب نشده یا در فهرست مجاز نیست.');}
        else if(n.kind==='literal'){
            if(n.type==='decimal'&&!decimalInputValid(n.value)||n.type==='boolean'&&typeof n.value!=='boolean')issues.push('مقدار ثابت معتبر وارد کنید؛ عدد اعشاری بدون جداکننده و با نقطه نوشته شود.');
            if(!['decimal','boolean'].includes(n.type)||typeof n.unit!=='string'||! /^[a-z][a-z0-9:_-]{0,63}$/.test(n.unit)||n.type==='boolean'&&n.unit!=='boolean')issues.push('نوع یا کد واحد مقدار ثابت معتبر نیست.');
        }else if(n.kind==='binary'){if(!operatorLabels[n.op])issues.push('عملگر پشتیبانی نمی‌شود.');visit(n.left,depth+1);visit(n.right,depth+1);}
        else if(n.kind==='if'){visit(n.condition,depth+1);visit(n.then,depth+1);visit(n.else,depth+1);}
        else if(n.kind==='function'){if(!['abs','min','max'].includes(n.name)||!Array.isArray(n.args)||n.args.length!==(n.name==='abs'?1:2))issues.push('تابع یا تعداد ورودی‌های آن معتبر نیست.');else n.args.forEach((x:any)=>visit(x,depth+1));}
        else if(n.kind==='formula'){
            const key=n.id+'@'+n.revision,v=versions.find(v=>v.id===n.id&&v.revision===n.revision);
            if(!v||stack.has(key))issues.push('نسخه دقیق مرجع در فهرست دریافت‌شده موجود نیست یا ارجاع دوری است؛ اعتبارسنجی سرور لازم است.');
            else {stack.add(key);visit(v.definition.expression,depth+1);stack.delete(key);}
        }else issues.push('نوع عبارت پشتیبانی نمی‌شود.');
    };visit(node,0);return {variables:variables.filter(v=>ids.has(v.id)),issues:[...new Set(issues)]};
}
