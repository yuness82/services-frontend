import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import queryBuilderHelper from './QueryParamsBuilder.helper';
import isObjectValid from './ObjectValid';
import PaginationHelper from '@/@interfaces/system-interfaces/PaginationHelper.interface';

const splitPath = window.location.pathname.split('?');


// This Helper is for storing the filter form data on URL and 
// Reset the Form Fields with their values that stored in URL QueryParams
// related files: api-client.srevice.ts: line 79
@Injectable({
    providedIn: 'root',
})
export default class QueryParamHelper {
    private url: string;
    private splittedUrl: string[];

    constructor(
        private router: Router,
        private activatedRoute: ActivatedRoute
    ) {}

    private takeSplitedPath() {
        this.url = this.router.url;
        if (this.url.includes('?')) {
            this.splittedUrl = this.url.split('?');
        } else {
            this.splittedUrl = [this.url];
        }
    }

    addObjToQueryParam(obj: { [key: string]: any }): void {
        this.takeSplitedPath();
        const queryParam = queryBuilderHelper(obj);
        const apiUrl = this.splittedUrl[0] + queryParam;
        console.log({ apiUrl, queryParam });

        this.router.navigateByUrl(apiUrl, {
            replaceUrl: true,
        });
    }

    clearQueryParams(): void {
        window.location.replace(splitPath[0]);
    }

    resetFilterFormWithQueryParams(filterOptions): {
        paginationConfig: PaginationHelper;
        filterData: any;
    } {
        let paginationConfig = null;
        let filterData = null;

        this.activatedRoute.queryParams.subscribe((values) => {
            paginationConfig = {
                page: +values?.page ?? 1,
                limit: +values?.limit ?? 10,
            };
            for (let index = 0; index < filterOptions.length; index++) {
                const field = filterOptions[index];
                const propertyName = field.name;
                const propertyType = field.type;
                if (values[propertyName]) {
                    if (
                        propertyType === 'dropdown' ||
                        propertyType === 'multiselect'
                    ) {
                        if (values[propertyName].includes(',')) {
                            field.defaultValue = values[propertyName]
                                .split(',')
                                .map((item) => +item);
                        } else {
                            field.defaultValue = [+values[propertyName]];
                        }
                    } else {
                        field.defaultValue = values[propertyName];
                    }
                }
            }
            const filter = {};
            filterOptions.forEach((item) => {
                if (item.defaultValue) {
                    filter[item.name] = item.defaultValue;
                }
                if (isObjectValid(filter)) {
                    filterData = filter;
                }
            });
        });

        return {
            paginationConfig,
            filterData,
        };
    }
}
