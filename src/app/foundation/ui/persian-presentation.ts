import { Pipe, PipeTransform } from '@angular/core';
/** Formatting only: preserve every authoritative digit and never infer currency or precision. */
export function exactAmount(value: unknown): string {
    if (typeof value !== 'string' || !/^-?\d+(?:\.\d+)?$/.test(value)) return 'مقدار معتبر در دسترس نیست';
    const [whole, fraction] = value.split('.');
    return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '٬') + (fraction === undefined ? '' : '٫' + fraction);
}
@Pipe({ name: 'exactAmount', standalone: true })
export class ExactAmountPipe implements PipeTransform {
    transform(value: unknown) {
        return exactAmount(value);
    }
}
@Pipe({name:'persianTimestamp',standalone:true})
export class PersianTimestampPipe implements PipeTransform {
    transform(value:unknown):string {
        if(typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return 'زمان ثبت در دسترس نیست';
        const date=new Date(value); if(!Number.isFinite(date.getTime())) return 'زمان نامعتبر';
        return new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tehran'}).format(date)+' (تهران)';
    }
}
/** ISO date-only stays date-only. UTC is a conversion anchor, not a due-date/calendar policy. */
export function jalaliDateOnly(value: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'تاریخ نامعتبر';
    const date = new Date(value + 'T00:00:00.000Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return 'تاریخ نامعتبر';
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'UTC',
    }).format(date);
}
