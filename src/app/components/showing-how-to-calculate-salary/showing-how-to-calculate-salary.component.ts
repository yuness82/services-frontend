import queryBuilderHelper from '@/@helpers/QueryParamsBuilder.helper';
import { PayrollCalculateDefineService } from '@/@services/calculate-define.service';
import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
type CalculateType = {
    Duration: number;
    ElementValue: string;
    EndDate: string;
    Id: string;
    PropertyGroup: string;
    PropertyTitle: string;
    StartDate: string;
};
type CalculateChildType = { [key: number]: [] };
type CalcSalaryQueryParamsType = { fullName?: string; nationalNo?: string; from?: string, isUserSelected?: string, organId?: string };
@Component({
    selector: 'aja-showing-how-to-calculate-salary',
    templateUrl: './showing-how-to-calculate-salary.component.html',
})
export class ShowingHowToCalculateSalaryComponent implements OnInit {
    calculate: CalculateType[] = [];
    calculateChild: CalculateChildType;
    isLoading: boolean = false;
    fullName: string = '';
    nationalNo: string = '';
    from: string = '';
    isUserSelected: string = null;
    organId: string = ""
    
    constructor(
        private payrollCalculateDefineService: PayrollCalculateDefineService,
        private route: ActivatedRoute,
        private router: Router,
        private location: Location
    ) {}

    ngOnInit() {
        this.fetch();
        this.route.queryParams.subscribe((qp: CalcSalaryQueryParamsType) => {
            this.fullName = qp.fullName;
            this.nationalNo = qp.nationalNo;
            this.from = qp.from;
            this.organId = qp?.organId;
            this.isUserSelected = qp?.isUserSelected
        });
    }
    onUserSelect(e) {}
    fetch() {
        this.isLoading = true;
        // http://localhost:4210/#/salary-operations/payroll-calculate-define/detail/175/151634
        this.payrollCalculateDefineService
            .getPersonnelPayrollDetail(this.route.snapshot.params.id, this.route.snapshot.params.personalId)
            .subscribe((res: any) => {
                if (!Array.isArray(res.data)) return;
                let dataGroupEndDateAndStartDate = {};
                let dataGroupPropertyGroup = {};
                let dataGroupId = {};

                res.data.map((item) => {
                    if (Array.isArray(dataGroupEndDateAndStartDate[`${item.EndDate}_${item.StartDate}`])) {
                        dataGroupEndDateAndStartDate[`${item.EndDate}_${item.StartDate}`].push(item);
                    } else {
                        dataGroupEndDateAndStartDate[`${item.EndDate}_${item.StartDate}`] = [];
                        dataGroupEndDateAndStartDate[`${item.EndDate}_${item.StartDate}`].push(item);
                    }
                    let valueElment = item.ElementValue;

                    if (valueElment && !Number.isNaN(+valueElment)) {
                        valueElment = (+valueElment).toLocaleString();
                    }
                    let ItemChild = {
                        label: `${item.PropertyTitle} : ${valueElment ?? ''}`,
                        data: item.Id,
                    };
                    if (Array.isArray(dataGroupPropertyGroup[`${item.PropertyGroup}`])) {
                        dataGroupPropertyGroup[`${item.PropertyGroup}`].push(ItemChild);
                    } else {
                        dataGroupPropertyGroup[`${item.PropertyGroup}`] = [];
                        dataGroupPropertyGroup[`${item.PropertyGroup}`].push(ItemChild);
                    }
                });

                let dataCreateTreeArray = Object.entries(dataGroupPropertyGroup).map((item) => ({
                    label: item[0],
                    data: item[1][0].data,
                    children: item[1],
                }));
                dataCreateTreeArray.map((item) => {
                    if (Array.isArray(dataGroupId[`${item.data}`])) {
                        dataGroupId[`${item.data}`].push(item);
                    } else {
                        dataGroupId[`${item.data}`] = [];
                        dataGroupId[`${item.data}`].push(item);
                    }
                });

                this.calculateChild = dataGroupId;
                this.calculate = Object.values(dataGroupEndDateAndStartDate);
                this.isLoading = false;
            });
    }
    onClickDismiss() {
        if (this.from) {
            let queryParamObj : any = {}
            if (this.isUserSelected === 'true') queryParamObj.nationalNo = this.nationalNo
            if (this.organId) queryParamObj.organId = this.organId

            this.router.navigateByUrl(`${this.from}${queryBuilderHelper(queryParamObj)}`, {
                state: null,
            });
        } else {
            this.location.historyGo(-1);
        }
    }
}
