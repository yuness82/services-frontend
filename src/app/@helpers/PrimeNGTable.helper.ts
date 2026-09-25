import { LazyLoadEvent } from "primeng/api";
import { BehaviorSubject, Subject } from "rxjs";
import { environment } from "../../environments/environment";

export class PrimeNGPaginationHelper {
  private _page: number = 1;
  private _totalPage: number = 1;
  private _totalRowCounts: number = 0;
  private _defaultRowsToShow: number = 10;
  private _lastLazyLoadEvent: LazyLoadEvent;
  private _defaultRowsToShowOptions: number[] = [10, 25, 50];
  constructor(private onPageChangeCallback: CallableFunction) { }

  // Getter for _page variable
  get page() {
    return this._page;
  }
  // Setter for _page variable
  set page(page: number) {
    this._page = page;
  }

  get TotalRowsCountRaw() {
    return this._totalRowCounts;
  }
  set TotalRowsCountRaw(count: number) {
    this._totalRowCounts = count;
  }


  // Getter for _totalPage variable
  get totalPage() {
    return this._totalPage
  }
  // Setter for _page variable
  set totalPage(totalPage: number) {
    this._totalPage = totalPage;
  }

  // Getter for other variables
  get TablesRowCount() { return this._defaultRowsToShow; }
  get TotalTablesRowCount() { return this.totalPage * this._defaultRowsToShow; }
  get DefaultRowsToShowOptions() { return this._defaultRowsToShowOptions; }
  get report() {
    return {
      first: ((this._page - 1) * this._defaultRowsToShow) + 1,
      last: (this._page * this._defaultRowsToShow) < this._totalRowCounts ? (this._page * this._defaultRowsToShow) : this._totalRowCounts
    };
  }

  set changeDefaultRows(rows: number) {
    if (this._lastLazyLoadEvent?.rows === rows) return
    this._defaultRowsToShow = rows;
    this._page = 1;
    this.onPageChangeCallback(this._lastLazyLoadEvent);
  }
  public reloadPage() {
    this.onPageChangeCallback(this._lastLazyLoadEvent);
  }
  public changePage(page: number) {
    this.page = page;
    this.onPageChangeCallback(this._lastLazyLoadEvent);
  }
  public reserPage(page: number=1) {
    this.page = page;
  }
  public onPageChange(ev: LazyLoadEvent) {
    this._lastLazyLoadEvent = ev;
    this.page = ev.first / ev.rows + 1;
    this._defaultRowsToShow = ev.rows
    this.onPageChangeCallback(ev);
  }
  public rowCalculator(index: number) {
    return ((this._page - 1) * this._defaultRowsToShow) + index + 1;
  }
  public sortFormatter(ev: LazyLoadEvent) {
    return (ev && ev.sortField) ? { field: ev.sortField, order: (ev.sortOrder == 1 ? 'ASC' : 'DESC') } : null
  }

}
