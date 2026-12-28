import getNestedObjValue from '@/@helpers/AccessNestedObjectValue';
import isObjectValid from '@/@helpers/ObjectValid';
import QueryParamHelper from '@/@helpers/URLQueryParamHelper';
import { EmptyResultModalService } from '@/@services/empty-result-modal.service';
import { Component, EventEmitter, Input, Output, TemplateRef, ContentChild, ContentChildren, QueryList, ViewChild, Injector, inject, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableService } from 'primeng/table';

@Component({
    selector: 'aja-dynamic-table',
    templateUrl: './dynamic-table.component.html',
    styleUrls: ['./dynamic-table.component.scss'],
})
export class DynamicTableComponent implements OnInit, OnChanges {
    rowData: any;
    _rowsPerPage: number = 10;
    _page: number = 0;
    //REQUIRED
    @Input() tableData: { [key: string]: any }[] = [];
    @Input() cols: { [key: string]: any }[] = [];
    @Input() total: number = 0;
    @Input() rows: number;
    @Input() rowsPerPageOptions = [10, 20, 50, 100];
    @Input() lazyLoadOnInit = true;
    @Input() selection: any;
    @Input() customSort = false;
    @Input() loadingIcon = 'pi pi-spin pi-spinner';
    @Input() tableStyle: Record<string,string> = {};
    @Input() scrollable = false;
    @Input() scrollHeight: string;
    @Input() showCurrentPageReport = true;
    @Output() selectionChange = new EventEmitter<any>();
    @Output() onLazyLoad = new EventEmitter<LazyLoadEvent>();
    @Output() onSort = new EventEmitter<any>();
    @ContentChildren(PrimeTemplate) projectedTemplates: QueryList<PrimeTemplate>;
    @ViewChild(Table,{static:true}) primeTable: Table;
    private parentInjector = inject(Injector);
    projectionInjector: Injector;
    projected(type:string) { return this.projectedTemplates?.find(t=>t.getType()===type)?.template; }

    //OPTIONAL
    @Input() emptyMessage?: string = '';
    @Input() loading?: boolean;
    @Input() emptyMessageColSpan?: number | string;
    @Input() selectionMode?: 'single' | 'multiple';
    @Input() customBodyTemplate!: TemplateRef<any>;
    @Input() rowTemplate?: TemplateRef<any>;
    @Input() caption = '';
    @Input() paginator = true;
    @Input() lazy = true;
    @Input() restoreQueryParams = true;
    @Input() showRowNumber = true;

    @Output() onRowSelect = new EventEmitter<any>();
    @Output() onRowUnselect = new EventEmitter<any>();
    @Output() pageChange = new EventEmitter<any>();
    @Output() onRowDoubleClick = new EventEmitter<any>();

    @ContentChild(TemplateRef) private customTemplate;

    constructor(
        private queryParamHelper: QueryParamHelper,
        private emptyResultModal: EmptyResultModalService,
    ) {}

    ngOnChanges(changes: SimpleChanges): void {
        if ((changes['tableData'] || changes['loading']) && this.loading !== true) {
            this.emptyResultModal.notifyTableUpdate(this.tableData, this.loading);
        }
    }

    ngOnInit(): void {
        this.projectionInjector=Injector.create({providers:[{provide:Table,useValue:this.primeTable},{provide:TableService,useValue:this.primeTable.tableService}],parent:this.parentInjector});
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
        this.rows = ev.rows;
        this._page = ev.first;
        const paginationConfig = {
            page: this._pageCalculator(ev.first, ev.rows),
            limit: ev.rows,
        };
        this.pageChange.emit(paginationConfig);
        this.onLazyLoad.emit(ev);
    };

    getObjectValues(obj, nestedPropertyAccessString) {
        return getNestedObjValue(obj, nestedPropertyAccessString);
    }
}
