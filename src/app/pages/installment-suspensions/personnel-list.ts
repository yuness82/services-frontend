export function parsePersonnelList(text: string): number[] {
    const normalized = text.replace(/[۰-۹]/g, char => String(char.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, char => String(char.charCodeAt(0) - 1632)).replace(/^\uFEFF/, '').trim();
    const tokens = normalized.split(/[\s,،;]+/).filter(Boolean);
    if (!tokens.length || tokens.length > 500) throw new Error('بین ۱ تا ۵۰۰ شماره پرسنلی وارد کنید.');
    if (tokens.some(token => !/^\d+$/.test(token) || Number(token) < 1 || Number(token) > 2147483647)) {
        throw new Error('فهرست باید فقط شامل شماره‌های صحیح مثبت باشد؛ عنوان ستون را حذف کنید.');
    }
    return [...new Set(tokens.map(Number))];
}
