import { Location } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { MessageService } from "primeng/api";
import { ApiClientService } from "../../../../@services/api-client.service";
import { BaseInfoDataValueModel, BaseInfoGetResponseModel, BaseInfoPostPatchResponseModel, CardStatusColor } from "../../basic-info.data-model";
import { BaseInfoService } from "../../basic-info.service";

type finalDataType= {
    systemId: string,
    name: string,
    isEditable: boolean
}

@Component({
    selector: 'add-base-info',
    templateUrl: 'add-base-info.template.html',
    styleUrls: ['add-base-info.style.scss']
})
export class AddEditBaseInfoComponent implements OnInit{
    isAddPage: boolean = true
    id : number | string  
    systemId : number | string
    addEditValueInfo: FormGroup
    cardStatusColor : CardStatusColor

    constructor(
        private route: ActivatedRoute, 
        private apiClient: ApiClientService,
        private baseInfoService: BaseInfoService,
        private location: Location,
        private messageService: MessageService
        ){
            this.id = this.route.snapshot.params['id']
            this.systemId =  this.route.snapshot.params['systemId']

            this.cardStatusColor = CardStatusColor.PRIMARY
        }
        
        ngOnInit(): void {
            this.isAddPage = this.id === '0'
            if (!this.isAddPage) {
                this.getUserDetailsById()
                this.cardStatusColor = CardStatusColor.WARNING
            }
            this.addEditValueInfo = new FormGroup ({
                'name': new FormControl(null, Validators.required),
                'isEditable': new FormControl(false) 
            })
        }
        
        handleBack() {
            this.location.historyGo(-1)
        }
        resetForm() {
            this.addEditValueInfo.reset({
                systemId: null,
                name: null,
                isEditable: false
            })
        }
        onSubmit() {
            if (this.addEditValueInfo.valid){
            const finalData = this.addEditValueInfo.value
            this.isAddPage ? 
                this.postUserData(finalData) :
                this.patchUserData(this.id, finalData)}
        }

        getUserDetailsById(){
            this.baseInfoService
            .getBaseInfoDetail(+this.id, +this.systemId)
                .subscribe((res : BaseInfoDataValueModel) => {
                    this.addEditValueInfo.reset({
                        systemId:res.systemId,
                        name: res.name,
                        isEditable:Boolean(res.isEditable)
                    })
                }, err => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'خطا',
                        detail: 'دریافت اطلاعات با خطا مواجه گردید'
                    })
                })
        }
        
        storeAndAddAgain() {
            this.apiClient
            .post(`base-info`, this.addEditValueInfo.value)
                .subscribe((res: BaseInfoPostPatchResponseModel) : void => {
                    this.resetForm()
                    this.messageService.add({
                        severity: 'success',
                        summary: 'موفق',
                        detail:'اطلاعات جدول ثبت گردید'
                    })
                }, err => {
                    this.messageService.add({
                        severity: 'error',
                        summary: 'خطا',
                        detail: 'عملیات با خطا مواجه گردید'
                    })
                })
        }   
            
        postUserData(data: finalDataType) {
            this.baseInfoService
                .postBaseNewInfo(data)
                    .subscribe((res: BaseInfoPostPatchResponseModel) : void => {
                        this.handleBack()
                        this.messageService.add({
                            severity: 'success',
                            summary: 'موفق',
                            detail:'اطلاعات جدول ثبت گردید'
                        })
                    }, err => {
                        this.messageService.add({
                            severity: 'error',
                            summary: 'خطا',
                            detail: 'عملیات با خطا مواجه گردید'
                        })
                    })
                        
        }

        patchUserData(id : number | string, data: finalDataType) {
            this.baseInfoService
                .patchBaseInfo(id, data)
                    .subscribe((res : BaseInfoPostPatchResponseModel) => {
                        this.handleBack()
                       this.messageService.add({
                            severity: 'success',
                            summary: 'موفق',
                            detail:'اطلاعات ویرایش گردید'
                        })
                    })
        }
}