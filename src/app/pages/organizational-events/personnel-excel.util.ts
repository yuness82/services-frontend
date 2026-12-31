/**
 * Zero-dependency helper for downloading a genuine OOXML (.xlsx) template
 * and parsing .xlsx / .csv / .txt personnel code lists in the browser.
 */

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

const HEADER_KEYWORDS = new Set([
    'کد پرسنلی',
    'کدپرسنلی',
    'شماره پرسنلی',
    'شماره کارمندی',
    'پرسنلی',
    'personnel',
    'personnel_code',
    'personnelcode',
    'user_id',
    'userid',
    'employee_code',
    'code',
    'id',
]);

export function normalizePersonnelCode(raw: string): string {
    const cleaned = String(raw ?? '')
        .replace(/^\uFEFF/, '')
        .trim()
        .replace(/^["'`]+|["'`]+$/g, '')
        .trim();
    if (!cleaned) return '';
    let out = '';
    for (const ch of cleaned) {
        const pi = PERSIAN_DIGITS.indexOf(ch);
        if (pi >= 0) {
            out += String(pi);
            continue;
        }
        const ai = ARABIC_DIGITS.indexOf(ch);
        if (ai >= 0) {
            out += String(ai);
            continue;
        }
        out += ch;
    }
    return out.trim();
}

export function splitPersonnelCodesInput(raw: string): string[] {
    return Array.from(
        new Set(
            String(raw ?? '')
                .split(/[\r\n\t,;،\s]+/)
                .map(normalizePersonnelCode)
                .filter((code) => code && !HEADER_KEYWORDS.has(code.toLowerCase())),
        ),
    );
}

function xmlEscape(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc ^= bytes[i];
        for (let b = 0; b < 8; b++) {
            crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function buildStoredZip(files: Array<{ name: string; content: string }>): Uint8Array {
    const enc = new TextEncoder();
    const localParts: Uint8Array[] = [];
    const centralParts: Uint8Array[] = [];
    let offset = 0;

    for (const file of files) {
        const nameBytes = enc.encode(file.name);
        const dataBytes = enc.encode(file.content);
        const crc = crc32(dataBytes);

        const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true); // UTF-8
        lv.setUint16(8, 0, true); // STORE
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        local.set(nameBytes, 30);
        local.set(dataBytes, 30 + nameBytes.length);
        localParts.push(local);

        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);
        centralParts.push(central);

        offset += local.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalSize = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalSize);
    let pos = 0;
    for (const p of [...localParts, ...centralParts, eocd]) {
        out.set(p, pos);
        pos += p.length;
    }
    return out;
}

function buildWorkbookBlob(sheetName: string, rows: string[][], colWidths: number[]): Blob {
    const sheetRows = rows
        .map(
            (cols, rIdx) =>
                `<row r="${rIdx + 1}">` +
                cols
                    .map((val, cIdx) => {
                        const colLetter = String.fromCharCode(65 + cIdx);
                        return `<c r="${colLetter}${rIdx + 1}" t="inlineStr" s="${rIdx === 0 ? 1 : 2}"><is><t>${xmlEscape(val)}</t></is></c>`;
                    })
                    .join('') +
                `</row>`,
        )
        .join('');

    const colsXml = colWidths
        .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
        .join('');

    const zipBytes = buildStoredZip([
        {
            name: '[Content_Types].xml',
            content:
                `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
                `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
                `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
                `<Default Extension="xml" ContentType="application/xml"/>` +
                `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
                `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
                `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
                `</Types>`,
        },
        {
            name: '_rels/.rels',
            content:
                `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
                `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
                `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
                `</Relationships>`,
        },
        {
            name: 'xl/workbook.xml',
            content:
                `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
                `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
                `<sheets><sheet name="${xmlEscape(sheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
                `</workbook>`,
        },
        {
            name: 'xl/_rels/workbook.xml.rels',
            content:
                `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
                `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
                `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
                `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
                `</Relationships>`,
        },
        {
            name: 'xl/styles.xml',
            content:
                `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
                `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
                `<fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Tahoma"/></font></fonts>` +
                `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F766E"/></patternFill></fill></fills>` +
                `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
                `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
                `<cellXfs count="3">` +
                `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
                `<xf numFmtId="49" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1"><alignment horizontal="center"/></xf>` +
                `<xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"><alignment horizontal="center"/></xf>` +
                `</cellXfs>` +
                `</styleSheet>`,
        },
        {
            name: 'xl/worksheets/sheet1.xml',
            content:
                `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
                `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
                `<sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>` +
                `<cols>${colsXml}</cols>` +
                `<sheetData>${sheetRows}</sheetData>` +
                `</worksheet>`,
        },
    ]);

    return new Blob([zipBytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
}

function triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function downloadPersonnelTemplateXlsx(filename = 'personnel-codes-template.xlsx'): void {
    const blob = buildWorkbookBlob(
        'کد پرسنلی',
        [['کد پرسنلی'], ['093004577'], ['0017104203']],
        [24],
    );
    triggerDownload(blob, filename);
}

export function downloadInvalidPersonnelXlsx(
    invalidRows: Array<{ code: string; reason: string }>,
    filename = 'invalid-personnel-codes.xlsx',
): void {
    const rows: string[][] = [
        ['کد پرسنلی', 'دلیل خطا'],
        ...invalidRows.map((r) => [r.code, r.reason]),
    ];
    const blob = buildWorkbookBlob('کدهای نامعتبر', rows, [22, 42]);
    triggerDownload(blob, filename);
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
    if (typeof DecompressionStream === 'undefined') {
        throw new Error('مرورگر از باز کردن فایل اکسل فشرده پشتیبانی نمی‌کند. لطفاً فایل را با فرمت CSV ذخیره و بارگذاری کنید.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    await writer.write(data);
    await writer.close();
    const buf = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(buf);
}

async function readZipEntries(buffer: ArrayBuffer): Promise<Map<string, string>> {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const dec = new TextDecoder('utf-8');
    const entries = new Map<string, string>();

    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
            eocdOffset = i;
            break;
        }
    }
    if (eocdOffset < 0) {
        throw new Error('ساختار فایل اکسل معتبر نیست.');
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);

    for (let i = 0; i < totalEntries; i++) {
        if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
        const method = view.getUint16(cdOffset + 10, true);
        const compressedSize = view.getUint32(cdOffset + 20, true);
        const nameLen = view.getUint16(cdOffset + 28, true);
        const extraLen = view.getUint16(cdOffset + 30, true);
        const commentLen = view.getUint16(cdOffset + 32, true);
        const localHeaderOffset = view.getUint32(cdOffset + 42, true);
        const name = dec.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
        cdOffset += 46 + nameLen + extraLen + commentLen;

        if (!name.startsWith('xl/worksheets/sheet') && name !== 'xl/sharedStrings.xml') continue;

        const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
        const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
        const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

        let contentBytes: Uint8Array;
        if (method === 0) {
            contentBytes = rawSlice;
        } else if (method === 8) {
            contentBytes = await inflateRaw(rawSlice);
        } else {
            continue;
        }
        entries.set(name, dec.decode(contentBytes));
    }

    return entries;
}

function parseSharedStrings(xml?: string): string[] {
    if (!xml) return [];
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const items = Array.from(doc.getElementsByTagName('si'));
    return items.map((si) =>
        Array.from(si.getElementsByTagName('t'))
            .map((t) => t.textContent ?? '')
            .join(''),
    );
}

function extractCodesFromSheetXml(xml: string, sharedStrings: string[]): string[] {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const rows = Array.from(doc.getElementsByTagName('row'));
    const codes: string[] = [];

    for (const row of rows) {
        const cells = Array.from(row.getElementsByTagName('c'));
        const firstCell = cells[0];
        if (!firstCell) continue;
        const cellType = firstCell.getAttribute('t');
        let rawVal = '';
        if (cellType === 'inlineStr') {
            rawVal = Array.from(firstCell.getElementsByTagName('t'))
                .map((t) => t.textContent ?? '')
                .join('');
        } else if (cellType === 's') {
            const idxText = firstCell.getElementsByTagName('v')[0]?.textContent ?? '';
            const idx = Number(idxText);
            rawVal = Number.isInteger(idx) ? (sharedStrings[idx] ?? '') : '';
        } else {
            rawVal = firstCell.getElementsByTagName('v')[0]?.textContent ?? '';
        }

        const code = normalizePersonnelCode(rawVal);
        if (!code || HEADER_KEYWORDS.has(code.toLowerCase())) continue;
        codes.push(code);
    }

    return Array.from(new Set(codes));
}

export async function parsePersonnelFile(file: File): Promise<string[]> {
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.xlsx')) {
        const entries = await readZipEntries(await file.arrayBuffer());
        const sheetName = Array.from(entries.keys())
            .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k))
            .sort()[0];
        if (!sheetName) {
            throw new Error('برگه (Sheet) معتبری در فایل اکسل یافت نشد.');
        }
        const sharedStrings = parseSharedStrings(entries.get('xl/sharedStrings.xml'));
        return extractCodesFromSheetXml(entries.get(sheetName)!, sharedStrings);
    }

    if (lowerName.endsWith('.csv') || lowerName.endsWith('.txt')) {
        const text = await file.text();
        return splitPersonnelCodesInput(text);
    }

    throw new Error('فرمت فایل مجاز نیست. لطفاً فایل با پسوند xlsx، csv یا txt انتخاب کنید.');
}
