import { documentStatus, latestDocument, inquiryStatus, documentName } from './evidence-presentation';
describe('Employee evidence presentation does not approve evidence', () => {
    it('keeps received, accepted and rejected documents distinct and retains original versions', () => {
        const entry: any = {
            document: {
                versions: [
                    { id: 'old', state: 'SUPERSEDED' },
                    { id: 'new', state: 'RECEIVED' },
                ],
            },
        };
        const original = JSON.stringify(entry);
        expect(latestDocument(entry).id).toBe('new');
        expect(documentStatus(entry).label).toContain('در انتظار بررسی');
        expect(JSON.stringify(entry)).toBe(original);
        entry.document.versions[1].state = 'REJECTED';
        expect(documentStatus(entry).next).toContain('دلیل');
        entry.document.versions[1].state = 'ACCEPTED';
        expect(documentStatus(entry).label).toContain('بررسی‌کننده');
    });
    it('does not turn absent or unknown evidence into approval', () => {
        expect(documentStatus({ document: {} }).label).toBe('دریافت نشده');
        expect(inquiryStatus(null).label).toBe('هنوز شروع نشده');
        expect(inquiryStatus({ state: 'FUTURE_STATE' }).label).toContain('در دسترس نیست');
        expect(documentName('PRIVATE_INTERNAL_CODE', {})).not.toContain('PRIVATE_INTERNAL_CODE');
    });
    for (const [state, word] of [
        ['QUEUED', 'انتظار ارسال'],
        ['PENDING', 'انتظار پاسخ'],
        ['DISPATCHING', 'حال ارسال'],
        ['FAILED', 'ناموفق'],
        ['UNKNOWN', 'مشخص نیست'],
        ['RECONCILIATION_REQUIRED', 'پیگیری کارشناس'],
    ]) {
        it(`explains ${state} without claiming success`, () => {
            expect(inquiryStatus({ state }).label).toContain(word);
        });
    }
    it('does not label completed unverified evidence as approved', () => {
        const result: any = {
            state: 'COMPLETED',
            result: { verified: false, proof: { decision: true } },
            evidenceFreshness: 'RECHECK_AT_USE',
        };
        expect(inquiryStatus(result).label).toContain('نیازمند بررسی');
        result.result.verified = true;
        expect(inquiryStatus(result, true).label).toContain('آزمایشی');
        expect(inquiryStatus(result, false).next).toContain('دوباره کنترل');
        result.evidenceFreshness = 'EXPIRED';
        expect(inquiryStatus(result).label).toContain('پایان یافته');
    });
});
