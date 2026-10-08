import { RecruitmentStatusEnum } from '@/@enums/RecruitmentStatus.enum';
import { queryParamsBuilder } from '@/@helpers/QueryParamBuilder.helper';
import { PaginationServiceHelper } from '@/@helpers/pagination-service.helper';
import { RuleEngineService } from '../../rule-engine.service';
import { IFormStructure } from '@/components/dynamic-filter/form.type';
import { Component, OnInit } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { RuleEngineFilter } from '../../rule-engine-model';
import { Router } from '@angular/router';
import { LoanRuleComponent } from '@/pages/loan-rule/loan-rule.component';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { BaseItemId } from '@/@enums/BaseItem.enum';
import { RuleEngineShowComponent } from '../show/show.component';
import { LoanRuleFormService } from '@/pages/loan-rule/loan-rule-form.service';
@Component({
    selector: 'aja-list',
    templateUrl: './list.component.html',
})
export class RuleEngineListComponent implements OnInit {
    valueFilter: RuleEngineFilter;
    tableData: any = { data: [], total: 0 };
    loading: boolean = false;
    isDeleted: any = [{ value: true, label: 'فعال' }, { value: false, label: 'غیر فعال' }, { value: null, label: 'همه' }];
    tablePagination: PaginationServiceHelper = new PaginationServiceHelper(() => this.fetchData(this.valueFilter));
    selectedRuleEngine: any = null;

    constructor(
        private ruleEngineService: RuleEngineService,
        private router: Router,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private loanRuleComponent: LoanRuleComponent,
        private baseInfoItemService: BaseInfoItemService,
        private ruleEngineShowComponent: RuleEngineShowComponent,
        private loanRuleFormService: LoanRuleFormService,


    ) { }

    ngOnInit(): void {
        this.fetchData();
        this.loadSelectOptionsFilter(BaseItemId.loanType, 'loanTypeId');
    }


    perator
    actionButtons: { add: boolean; edit: boolean; remove: boolean; update: boolean } = {
        add: false,
        edit: false,
        remove: false,
        update: false,
    };

    formOptions: IFormStructure[] = [

        {
            type: 'dropdown',
            name: 'loanTypeId',
            label: 'نوع وام',
            column: '2',
        },

        {
            type: 'dropdown',
            name: 'isDeleted',
            label: 'فعال است یا خیر',
            column: '1',
            selectOptions: this.isDeleted,
            defaultValue: null
        },

    ];

    fetchData = (data?) => {
        this.ruleEngineService
            .getAllRuleEngine({ ...data, page: this.tablePagination.page, limit: this.tablePagination.limit })
            .subscribe((res) => {
                this.tableData = res;
            });
    };

    loadSelectOptionsFilter = (baseItemId: string, itemNameFilter: string) => {
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+baseItemId).subscribe((res: any) => {
            this.formOptions.filter((e) => e.name == itemNameFilter)[0].selectOptions = res.map((item) => ({
                label: item.name,
                value: item.id,
            }));
        });
    };

    get RecruitmentStatusEnum() {
        return RecruitmentStatusEnum
    }

    onFormReset(formData) {
        this.fetchData(queryParamsBuilder(formData));
    }
    onFilterData(data) {
        this.valueFilter = data;
        this.fetchData(this.valueFilter);
    }

    deleteEntity(data) {
        this.confirmationService.confirm({
            message: 'آیا از حذف این مورد مطمئن هستید؟',
            key: 'deleteDialog',
            accept: () => {
                this.ruleEngineService.deleteRuleEngine(data.id).subscribe((res) => {
                    this.messageService.add({
                        severity: "success",
                        detail: " اطلاعات با موفقیت حذف گردید",
                    }), this.fetchData();
                });
                err =>
                    this.messageService.add({
                        severity: "error",
                        detail: "خطا در حذف اطلاعات",
                    })
            },
        });
    }
    handleEdit() {
        this.handleClickAddEdit(this.selectedRuleEngine.id)
    }

    handleClickAddEdit(id: number): void {
        this.loanRuleFormService.resetAllForms();
        // this.loanRuleComponent.disableSteps();
        this.router.navigate(id == 0 ? ["loan-rule-engine", "rule-engine", "create"] : [`loan-rule-engine/rule-engine/edit/${id}`]);
    }

    // handleShow() {
    //     this.handleClickShow(this.selectedRuleEngine.id)
    // }

    handelDelete(){
        this.loanRuleFormService.deleteLoanRule(this.selectedRuleEngine.id).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: "قانون وام با موفقیت حذف شد",
            }),
            err =>
                this.messageService.add({
                    severity: "error",
                    detail: "عملیات با خطا مواجه گردید",
                })
        })
        this.fetchData();
    }

    handleClickShow(operation: "show" | "edit" , id: number): void {
        this.router.navigate(["loan-rule-engine", "rule-engine", operation , id])
    }

    handleClickEdit(id: number): void {
        this.router.navigate(id == 0 ? ["loan-rule-engine", "rule-engine", "edit"] : [`loan-rule-engine/rule-engine/show/${id}`]);
    }


    handelEnabelOrDieable(data) {
        this.ruleEngineService.updateIsDelete(data).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: "عملیات با موفقیت انجام شد",
            }), this.fetchData();
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "عملیات با خطا مواجه گردید",
            })
    }


    onRowSelect() {
    }

    onRowUnSelect() {
        this.selectedRuleEngine = null
    }
}
