import getNestedObjValue from '@/@helpers/AccessNestedObjectValue';
import isObjectValid from '@/@helpers/ObjectValid';
import QueryParamHelper from '@/@helpers/URLQueryParamHelper';
import { Component, EventEmitter, Input, Output, TemplateRef, ContentChild, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';

@Component({
    selector: 'aja-dynamic-table',
    templateUrl: './dynamic-table.component.html',
    styleUrls: ['./dynamic-table.component.scss'],
})
export class DynamicTableComponent implements OnInit {
    rowData: any;
    _rowsPerPage: number = 10;
    _page: number = 0;
    //REQUIRED
    @Input() tableData: { [key: string]: any }[];
    @Input() cols: { [key: string]: any }[];
    @Input() total: number;

    //OPTIONAL
    @Input() emptyMessage?: string = 'اطلاعات یافت نشد';
    @Input() loading?: boolean;
    @Input() emptyMessageColSpan?: number | string;
    @Input() selectionMode?: 'single' | 'multiple';
    @Input() customBodyTemplate!: TemplateRef<any>;
    @Input() rowTemplate?: TemplateRef<any>;
    @Input() caption = '';
    @Input() paginator = true;
    @Input() lazy = true;
    @Input() restoreQueryParams = true;

    @Output() onRowSelect = new EventEmitter<any>();
    @Output() onRowUnselect = new EventEmitter<any>();
    @Output() pageChange = new EventEmitter<any>();
    @Output() onRowDoubleClick = new EventEmitter<any>();

    @ContentChild(TemplateRef) private customTemplate;

    constructor(private queryParamHelper: QueryParamHelper) {}

    ngOnInit(): void {
        if (!this.restoreQueryParams) return;
        const { paginationConfig } = this.queryParamHelper.resetFilterFormWithQueryParams([]);

        if (
            isObjectValid(paginationConfig) &&
            Number.isInteger(paginationConfig.limit) &&
            paginationConfig.limit > 0 &&
            Number.isInteger(paginationConfig.page) &&
            paginationConfig.page > 0
        ) {
            this._rowsPerPage = paginationConfig.limit;
            this._page = paginationConfig.limit * paginationConfig.page - paginationConfig.limit;
        }
    }

    private _pageCalculator(first, rows) {
        return Math.floor(first / rows) + 1;
    }

    rowSelect(event) {
        this.onRowSelect.emit(event);
    }

    rowUnselect(event) {
        this.onRowUnselect.emit(event);
    }

    onDoubleClick(value) {
        this.onRowDoubleClick.emit(value);
    }

    onPageChange = (ev?: LazyLoadEvent) => {
        if (!ev || !Number.isInteger(ev.rows) || ev.rows <= 0 || !Number.isInteger(ev.first) || ev.first < 0) return;
        this._rowsPerPage = ev.rows;
        this._page = ev.first;
        const paginationConfig = {
            page: this._pageCalculator(ev.first, ev.rows),
            limit: ev.rows,
        };
        this.pageChange.emit(paginationConfig);
    };

    getObjectValues(obj, nestedPropertyAccessString) {
        return getNestedObjValue(obj, nestedPropertyAccessString);
    }
}
