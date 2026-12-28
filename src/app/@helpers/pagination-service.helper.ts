import { LazyLoadEvent } from 'primeng/api';
import { BehaviorSubject, pairwise } from 'rxjs';

export class PaginationServiceHelper {
  private _first = 0;
  private _page = 1;
  private _limit = 10;
  private _sort: any = {};
  private tableBehavior: BehaviorSubject<LazyLoadEvent> = new BehaviorSubject(null);

  constructor(private onPageChangeCallback?: CallableFunction) {
    this.tableBehavior.pipe(pairwise()).subscribe((v) => {
      const [prev, curr] = v;
      console.log('behave change', v);
      if (curr.sortField) {
        this._sort = { sortField: curr.sortField, sortOrder: curr.sortOrder === 1 ? 'ASC' : 'DESC' };
      }
      this._first = curr.first;
      this._page = curr.first / curr.rows + 1;
      this._limit = curr.rows;

      if (prev?.rows !== curr.rows || prev?.first !== curr.first) {
        return this.onPageChangeCallback({ page: this._page, limit: this._limit, first: curr.first });
      }
      // if (prev?.sortField !== curr.sortField || prev?.sortOrder !== curr.sortOrder) {

      //   return this.onPageChangeCallback({ page: curr.first / curr.rows + 1, limit: curr.rows, first: curr.first });
      // }
    });
  }
  onLazyLoad(event) {
    this.tableBehavior.next(event);
  }
  get page() {
    return this._page;
  }
  get limit() {
    return this._limit;
  }
  getFirst() {
    return this._first;
  }
  get sort() {
    return this._sort;
  }

  setPage(page) {
    this._page = page;
  }
  setLimit(limit) {
    this._limit = limit;
  }
  setSort(params: { field: string; order: 'ASC' | 'DESC' }) {
    this._sort = params;
  }
  resetFirst() {
    this._first = 0;
  }
  resetPagination() {
    this.setPage(1);
    this.setLimit(10);
    this.resetFirst();
    this.tableBehavior.value?.forceUpdate();
  }
  calculateOfflineLazyLoad(data: unknown[], totalRecordsLength: number, mustPaginate: boolean) {
    if (!mustPaginate) return { data, total: totalRecordsLength };
    if (!data) return { data: [], total: 0 };
    if (mustPaginate)
      return {
        data: data.slice(this._first, this._page * this._limit),
        total: totalRecordsLength,
      };
    return { data: data.slice(this._first, this._limit), total: 0 };
  }
}
