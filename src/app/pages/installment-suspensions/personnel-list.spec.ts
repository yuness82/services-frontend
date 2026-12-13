import { parsePersonnelList } from './personnel-list';
describe('Personnel batch import', () => {
    it('accepts Persian/Arabic digits and removes duplicate employees', () => {
        expect(parsePersonnelList('\uFEFF۱۲۳\n٤٥٦,123؛'.replace('؛', ';'))).toEqual([123, 456]);
    });
    for (const input of ['', 'employeeNo\n123', '-1', '1.5', '=1+1', '2147483648', '0']) {
        it(`rejects invalid input ${JSON.stringify(input)}`, () => expect(() => parsePersonnelList(input)).toThrow());
    }
    it('bounds a batch before making a request', () => expect(() => parsePersonnelList(Array(501).fill('1').join('\n'))).toThrow());
});
