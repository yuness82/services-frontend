import { BaseItemId } from '@/@enums/BaseItem.enum';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { VariablesService } from '../../variables.service'; 
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { variablesDataValueModel } from '../../variables.data-model';
@Component({
    selector: 'aja-variables-modify-create',
    templateUrl: './modify-create.component.html',
})
export class variablesModifyCreateComponent implements OnInit {
    fm: FormGroup;
    variablesId: number = NaN;
    variables;
    data: variablesDataValueModel = new variablesDataValueModel()
    filterParams: any = null;
    organizationOwner$ = this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.OrganType);
    fieldvariables;
    typeId$ = this.baseItemService.getAllBaseItemByBaseInfoId(+BaseItemId.variableType);
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private VariablesService: VariablesService,
        private messageService: MessageService,
        private baseItemService: BaseInfoItemService,
        private baseInfoItemService: BaseInfoItemService,
        private fb: FormBuilder,
        private activatedRoute: ActivatedRoute,
        private router: Router,
    ) {
        this.CreateFormGroupFields();
        this.GetQueryParams();
        this.modifyCreate();
    }

    ngOnInit(): void {
        const param = this.activatedRoute.snapshot.params;
        this.variablesId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const variablesId = param.id;
        if (!variablesId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            title: [null, Validators.required],
            token: [null, Validators.required],
            value: [null],
            typeId: [null, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.variablesId = params.id;
            if (this.variablesId) {
                this.getVariablesById(this.variablesId);
            }
        });
    }


    getVariablesById(id: number | string) {
        this.VariablesService.getVariablesById(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.variablesId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.VariablesService.editVariables(this.variablesId, this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ویرایش گردید",
            }),this.returnToListPage() 
            });
            err =>
                this.messageService.add({
                    severity: "error",
                    detail: "خطا در ویرایش اطلاعات",
                })
    }



    create(): void {
        this.VariablesService.newVariables(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            }),this.returnToListPage() 
            });
            err =>
                this.messageService.add({
                    severity: "error",
                    detail: "خطا در ثبت اطلاعات",
                })
    }

    createAndAgain(): void {
        this.VariablesService.newVariables(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            })
            });
            err =>
                this.messageService.add({
                    severity: "error",
                    detail: "خطا در ثبت اطلاعات",
                })
    }
    storeAndAddAgain() {
        this.createAndAgain();
        this.CreateFormGroupFields();
    }

    returnToListPage(): void {
        this.router.navigateByUrl('formula-management/variables');
    }

}