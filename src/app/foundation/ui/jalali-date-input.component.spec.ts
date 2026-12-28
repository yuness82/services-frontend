import { formatJalaliTyping, jalaliInputToIso, JalaliDateInputComponent } from './jalali-date-input.component';
describe('Jalali date-only employee input', () => {
    it('auto-formats continuous Jalali digits into YYYY/MM/DD', () => {
        expect(formatJalaliTyping('14050')).toBe('1405/0');
        expect(formatJalaliTyping('14050901')).toBe('1405/09/01');
        expect(formatJalaliTyping('۱۴۰۵۰۹۰۱')).toBe('1405/09/01');
    });
    it('converts Persian and Latin digits without timezone shifts', () => {
        expect(jalaliInputToIso('۱۴۰۵/۰۷/۲۵')).toBe('2026-10-17');
        expect(jalaliInputToIso('1405/07/25')).toBe('2026-10-17');
    });
    it('validates real leap days and month lengths by round trip', () => {
        expect(jalaliInputToIso('1403/12/30')).toBe('2025-03-20');
        expect(jalaliInputToIso('1404/12/30')).toBeNull();
        expect(jalaliInputToIso('1405/07/31')).toBeNull();
    });
    it('rejects partial dates, timestamps and invalid expressions', () => {
        for (const v of [
            '1405/7/2',
            '2026-10-17',
            '1405/00/10',
            '1405/01/00',
            '1405/13/01',
            '1405/07/25T00:00Z',
            '<script>',
        ])
            expect(jalaliInputToIso(v)).toBeNull();
    });
    it('does not submit the previous valid date after invalid user input', () => {
        const c = new JalaliDateInputComponent();
        c.value = '2026-10-17';
        const emitted: string[] = [];
        c.valueChange.subscribe((v) => emitted.push(v));
        c.change('1405/07/99');
        c.value = '';
        expect(c.invalid).toBeTrue();
        expect(emitted).toEqual(['']);
        expect(c.text).toBe('1405/07/99');
    });
});
