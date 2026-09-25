import { HttpResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Subject, from, queueScheduler, timer } from "rxjs";
import {
  delayWhen,
  first,
  retry,
  retryWhen,
  tap,
  timeout
} from "rxjs/operators";
import { RequestType } from "../@enums/RequestType.enum";
import { PrimeNGPaginationHelper } from "@/@helpers/PrimeNGTable.helper"; 
import { ResponseQueue } from "@/@interfaces/system-interfaces/HttpQueue.interface"; 
import { ApiClientService } from "./api-client.service";

@Injectable({
  providedIn: "root",
})
export class HttpQueue {
  private _requestId;
  private _apiLocation;
  private _payload;
  private _header;
  private _baseUrl;
  private _type;
  private _retry = 0;
  private _query = {};
  private _primeNGPaginationHelper: PrimeNGPaginationHelper;
  private _filter: string = "null";
  private _sort: string = "null";
  private _timeout = 10000;
  private _requests = [];
  private _request$: Subject<any> = new Subject<any>();
  private _responseQueueArray: ResponseQueue[] = [];
  constructor(private apiClientService: ApiClientService) {
    this.queueHandler();
  }

  WithLocation(location: string[]) {
    this._apiLocation = location.join("/");
    return this;
  }
  WithBaseUrl(url: string) {
    this._baseUrl = url;
    return this;
  }
  WithPayload(payload: any) {
    this._payload = payload;
    return this;
  }
  WithHeader(header: any) {
    this._header = header;
    return this;
  }
  WithRetry(retry: number) {
    this._retry = retry;
    return this;
  }
  WithPaginationHelper(paginationHelper: PrimeNGPaginationHelper) {
    this._primeNGPaginationHelper = paginationHelper;
    return this;
  }
  WithFilter(filter: any) {
    this._filter = btoa(encodeURI(JSON.stringify(filter || null)));
    return this;
  }
  WithSort(sort: any) {
    this._sort = btoa(encodeURI(JSON.stringify(sort || null)));
    return this;
  }
  WithTimeout(timeout: number) {
    this._timeout = timeout;
    return this;
  }
  WithType(type: RequestType) {
    this._type = type;
    return this;
  }
  WithQuery(query: any) {
    this._query = query;
    return this;
  }

  Queue(): Promise<string> {
    return new Promise((resolve, _) => {
      this._requestId = Date.now().toString();
      const CONFIG = {
        id: this._requestId,
        apiLocation: this._apiLocation,
        payload: this._payload,
        header: this._header,
        retry: this._retry,
        paginationHelper: this._primeNGPaginationHelper,
        filter: this._filter,
        sort: this._sort,
        timeout: this._timeout,
        baseUrl: this._baseUrl,
        type: this._type,
      };
      this._requests.push(CONFIG);
      this._request$.next(CONFIG);
      resolve(this._requestId);
      this.flushDate();
    });
  }

  AddResponseHandler(
    id: string,
    callback: CallableFunction,
    errorHandler?: CallableFunction
  ) {
    this._responseQueueArray.push({
      id: id,
      action: callback,
      error: errorHandler,
    });
  }

  private flushDate() {
    this._requestId = "";
    this._apiLocation = "";
    this._payload = {};
    this._header = {};
    this._primeNGPaginationHelper = null;
    this._filter = "null";
    this._sort = "null";
    this._type = RequestType.GET;
    this._retry = 0;
    this._timeout = 10000;
    this._baseUrl = "";
  }

  private queueHandler() {
    this._request$.subscribe((config) => {
      switch (config.type) {
        case RequestType.GET:
          queueScheduler.schedule(() => {
            this.apiClientService
              .get(config.apiLocation, {
                Page:
                  (
                    config.paginationHelper as PrimeNGPaginationHelper
                  )?.page.toString() || "",
                Filter: config.filter,
                Sort: config.sort,
                Limit:
                  (
                    config?.paginationHelper as PrimeNGPaginationHelper
                  )?.TablesRowCount?.toString() || "",
                ...config.header,
              })
              .pipe(retry(config.retry), timeout(config.timeout))
              .subscribe({
                next: (x: HttpResponse<any>) =>
                  this.queueResponseHandler(
                    x,
                    config.id,
                    config.paginationHelper
                  ),
                error: (e) =>
                  this.queueResponseHandler(e, config.id, null, true),
              });
          });
          break;
        case RequestType.POST:
          queueScheduler.schedule(() => {
            this.apiClientService
              .post(config.apiLocation, config.payload, {
                Page:
                  (
                    config.paginationHelper as PrimeNGPaginationHelper
                  )?.page.toString() || "",
                Filter: config.filter,
                Sort: config.sort,
                Limit:
                  (
                    config?.paginationHelper as PrimeNGPaginationHelper
                  )?.TablesRowCount?.toString() || "",
                ...config.header,
              })
              .pipe(retry(config.retry), timeout(config.timeout))
              .subscribe({
                next: (x: HttpResponse<any>) =>
                  this.queueResponseHandler(
                    x,
                    config.id,
                    config.paginationHelper
                  ),
                error: (e) => {
                  this.queueResponseHandler(e, config.id, null, true);
                },
              });
          });
          break;
        case RequestType.PUT:
          queueScheduler.schedule(() => {
            this.apiClientService
              .Put(config.apiLocation, config.payload, {
                Page:
                  (
                    config.paginationHelper as PrimeNGPaginationHelper
                  )?.page.toString() || "",
                Filter: config.filter,
                Sort: config.sort,
                Limit:
                  (
                    config?.paginationHelper as PrimeNGPaginationHelper
                  )?.TablesRowCount?.toString() || "",
                ...config.header,
              })
              .pipe(retry(config.retry), timeout(config.timeout))
              .subscribe({
                next: (x: HttpResponse<any>) =>
                  this.queueResponseHandler(
                    x,
                    config.id,
                    config.paginationHelper
                  ),
                error: (e) =>
                  this.queueResponseHandler(e, config.id, null, true),
              });
          });
          break;
        case RequestType.DELETE:
          queueScheduler.schedule(() => {
            this.apiClientService
              .delete(config.apiLocation, {
                Page:
                  (
                    config.paginationHelper as PrimeNGPaginationHelper
                  )?.page.toString() || "",
                Filter: config.filter,
                Sort: config.sort,
                Limit:
                  (
                    config?.paginationHelper as PrimeNGPaginationHelper
                  )?.TablesRowCount?.toString() || "",
                ...config.header,
              })
              .pipe(retry(config.retry), timeout(config.timeout))
              .subscribe({
                next: (x: HttpResponse<any>) =>
                  this.queueResponseHandler(
                    x,
                    config.id,
                    config.paginationHelper
                  ),
                error: (e) =>
                  this.queueResponseHandler(e, config.id, null, true),
              });
          });
          break;

        default:
          break;
      }
    });
  }

  private queueResponseHandler(
    response: any,
    id: string,
    paginationHandler: PrimeNGPaginationHelper,
    error: boolean = false
  ) {
    from(this._responseQueueArray)
      .pipe(
        first((q) => q.id == id),
        retryWhen((errors) =>
          errors.pipe(
            // log error message
            tap((_) => {
              console.error(`Request ID: ${id} was not found!`);
              console.log(`Retrying in 2 seconds!`);
            }),
            // restart in 2 seconds
            delayWhen((_) => timer(2000))
          )
        )
      )
      .subscribe((q) => {
        if (!error) {
          const countRows =
            response.data?.length > 0 ? response.total : response.data?.total;
          const data =
            response.data?.length > 0 ? response.data : response.data?.data;
          if (data?.length>0) {
              if (paginationHandler) {
                paginationHandler.totalPage = this.calculatePages(
                  paginationHandler,
                  countRows
                );
                paginationHandler.TotalRowsCountRaw = countRows;
              }
          }
          q.action(response);
        } else {
          if (paginationHandler) paginationHandler.totalPage = 1;
          if (q.error) {
            q.error(response);
          }
        }
        this._responseQueueArray.splice(
          this._responseQueueArray.findIndex((q) => q.id == id),
          1
        );
      });
  }

  private calculatePages(
    PInstance: PrimeNGPaginationHelper,
    rows: number
  ): number {
    if (rows % PInstance.TablesRowCount == 0) {
      return rows / PInstance.TablesRowCount;
    } else {
      return Math.floor(rows / PInstance.TablesRowCount) + 1;
    }
  }
}
