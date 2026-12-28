import { Location } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { MessageService } from "primeng/api";
import { Subject } from "rxjs";
import {
    BaseItemDetailDataModel,
    PostNewBaseItemDataModel
} from "../../basic-info.data-model";
import { BaseInfoService } from "../../basic-info.service";

type Condition = "LEAVE" | "STAY"

@Component({
    selector: 'add-edit-base-item',
    templateUrl: 'add-edit-base-item.template.html',
    styleUrls: ['./add-edit-base-item.style.scss']
})
export class AddEditBaseItemComponent implements OnInit {
    text: string;
    params: {
        baseInfoId: string | number
        operation: 'create' | 'edit'
        baseItemId: string | number
    }
    isAddPage: boolean = true
    baseInfoOptions: []
    results: Array<string>;
    response: any;
    dataSchema: BaseItemDetailDataModel = new BaseItemDetailDataModel()
    selectedBaseInfo: any;
    cancelSearchApiCall: Subject<void> = null
    cancelToken: Subject<void> = new Subject()
    cardStatusColor: 'primary' | 'warning' = 'primary'

    constructor(
        private messageService: MessageService,
        private route: ActivatedRoute,
        private location: Location,
        private baseInfoItemDataService: BaseInfoService,
    ) {
        this.params = {
            baseInfoId: this.getRequestedParamValue('baseInfoId'),
            operation: this.getRequestedParamValue('operation'),
            baseItemId: this.getRequestedParamValue('baseItemId'),
        }
    }

    getRequestedParamValue(paramName) {
        return this.route.snapshot.params[paramName]
    }

    ngOnInit(): void {
        this.isAddPage = this.params.operation === "create"

        if (!this.isAddPage) {
            this.cardStatusColor = 'warning'
            this.baseInfoItemDataService
                .getBaseItemDetails(this.params.baseItemId, this.cancelToken)
                .subscribe((res: BaseItemDetailDataModel) => {
                    this.dataSchema = res
                }, err => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'خطا',
                        detail: 'دریافت اطلاعات با مشکل مواجه گردید',
                        life: 1000
                    })
                })
        }
        this.baseInfoItemDataService.getAll({}).subscribe((res: any) => {
            if (this.params.baseInfoId) {
                this.selectedBaseInfo = res.data.find((item) => item.id === +this.params.baseInfoId).name;
            } else {
                this.results = res.data.map((item) => item.name);

            }
        });
    }

    search(event: { originalEvent: InputEvent; query: string }) {}

    onSelection() {

    }

    modifyData(): PostNewBaseItemDataModel {
        return {
            name: this.dataSchema.name?.trim(),
            isActive: this.dataSchema.isActive,
            baseInfoId: +this.params.baseInfoId,
            code: Number(this.dataSchema.code),
        }
    }

    handleBack() {
        this.location.historyGo(-1)
    }

    handleSubmit(form) {
        if (!this.isInputValid()) return;
        if (this.isAddPage) {
            this.postBaseItemData('LEAVE')
        } else {
            this.patchBaseItemData()
        }
    }

    storeAndAddAgain() {
        if (!this.isInputValid()) return;
        this.postBaseItemData('STAY')
    }

    private isInputValid(): boolean {
        const code = Number(this.dataSchema.code);
        const name = this.dataSchema.name?.trim();
        if (this.dataSchema.code === null || this.dataSchema.code === undefined || this.dataSchema.code === '' as any || Number.isNaN(code)) {
            this.messageService.add({
                severity: 'warn',
                summary: 'هشدار',
                detail: 'لطفاً کد معتبر وارد کنید'
            });
            return false;
        }
        if (!name) {
            this.messageService.add({
                severity: 'warn',
                summary: 'هشدار',
                detail: 'لطفاً نام اطلاعات پایه را وارد کنید'
            });
            return false;
        }
        return true;
    }

    resetForm() {
        this.dataSchema = {
            name: '',
            code: 0,
            isActive: false,
            id: 0
        }
    }

    postBaseItemData(condition: Condition) {
        const formattedData = this.modifyData()

        this.baseInfoItemDataService
            .postBaseItem(formattedData)
            .subscribe(res => {
                if (condition === 'STAY') this.resetForm()
                if (condition === 'LEAVE') this.handleBack()
                this.messageService.add({
                    severity: 'success',
                    summary: 'موفق',
                    detail: 'با موفقیت اضافه گردید'
                })
            }, err => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'خطا',
                    detail: err?.error?.message || 'عملیات با خطا مواجه گردید'
                })
            })
    }

    patchBaseItemData() {
        const formattedData = this.modifyData();

        this.baseInfoItemDataService
            .patchBaseItem(this.params.baseItemId, formattedData)
            .subscribe(res => {
                this.messageService.add({
                    severity: 'success',
                    summary: 'موفق',
                    detail: 'با موفقیت ذخیره گردید'
                })
                this.handleBack()
            }, err => {
                this.messageService.add({
                    severity: 'error',
                    summary: 'خطا',
                    detail: err?.error?.message || 'عملیات با خطا مواجه گردید'
                })
            })
    }

}