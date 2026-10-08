/** SpreadsheetML is opened by Excel; strings preserve long identifiers and prevent formula injection. */
export function spreadsheetXml(headers: string[], rows: string[][]): string {
    const escape = (value: string) => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const row = (cells: string[]) => `<Row>${cells.map(cell => `<Cell><Data ss:Type="String">${escape(cell)}</Data></Cell>`).join('')}</Row>`;
    return '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
        '<Worksheet ss:Name="اقساط"><Table>' + [headers, ...rows].map(row).join('') +
        '</Table><WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><DisplayRightToLeft/></WorksheetOptions></Worksheet></Workbook>';
}

export function printReport(title: string, notice: string, headers: string[], rows: string[][]): boolean {
    const popup = window.open('', '_blank', 'width=1100,height=800');
    if (!popup) return false;
    popup.opener = null;
    const doc = popup.document;
    doc.documentElement.lang = 'fa'; doc.documentElement.dir = 'rtl'; doc.title = title;
    const style = doc.createElement('style');
    style.textContent = 'body{font-family:Tahoma,sans-serif;padding:20px}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #bbb;padding:8px;text-align:right}thead{display:table-header-group}tr{break-inside:avoid}@page{size:A4 landscape;margin:12mm}';
    doc.head.appendChild(style);
    const heading = doc.createElement('h1'); heading.textContent = title; doc.body.appendChild(heading);
    const paragraph = doc.createElement('p'); paragraph.textContent = notice; doc.body.appendChild(paragraph);
    const table = doc.createElement('table');
    for (const [index, cells] of [headers, ...rows].entries()) {
        const section = index === 0 ? table.createTHead() : table.tBodies[0] || table.createTBody();
        const tr = section.insertRow();
        cells.forEach(value => { const cell = doc.createElement(index === 0 ? 'th' : 'td'); cell.textContent = value; tr.appendChild(cell); });
    }
    doc.body.appendChild(table);
    popup.focus(); popup.print();
    return true;
}
