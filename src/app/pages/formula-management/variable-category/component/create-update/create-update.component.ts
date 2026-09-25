import { VariableCategoryService } from '../../variable-category.service';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { VAriableCategoryDataValueModel } from '../../interfaces&models/variable-category.data-model';
import { BaseInfoItemService } from '@/@services/base-info-item/base-info-item.service';
import { VariablesService } from '@/pages/formula-management/variables/variables.service';
import { VariableTypeEnum } from '../../enums/variable-type.enum';
import { BaseItemId } from '@/@enums/BaseItem.enum';
@Component({
    selector: "aja-create-update",
    templateUrl: "./create-update.component.html",
})
export class VariableCategoryModifyCreateComponent implements OnInit {
    fm: FormGroup;
    variableCategoryId: number = NaN;
    variableCategory;
    data: VAriableCategoryDataValueModel = new VAriableCategoryDataValueModel()
    filterParams: any = null;
    fieldVariableCategory;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;
    formulaName: any;
    categoryName: any;


    constructor(
        private variableCategoryService: VariableCategoryService,
        private baseInfoItemService: BaseInfoItemService,
        private variablesService: VariablesService,
        private messageService: MessageService,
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
        this.variableCategoryId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
        this.variablesService.getAllByTypeId(+VariableTypeEnum.Formula).subscribe((res) => this.formulaName = res)
        this.baseInfoItemService.getAllBaseItemByBaseInfoId(+BaseItemId.category).subscribe((res) => this.categoryName = res)
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const variableCategoryId = param.id;
        if (!variableCategoryId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            categoryId: [null, Validators.required],
            variableId: [null, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.variableCategoryId = params.id;
            if (this.variableCategoryId) {
                this.getVariableCategoryById(this.variableCategoryId);
            }
        });
    }


    getVariableCategoryById(id: number | string) {
        this.variableCategoryService.getVariableCategoryById(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.variableCategoryId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.variableCategoryService.editVariableCategory(this.variableCategoryId, this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ویرایش گردید",
            }), this.returnToListPage()
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ویرایش اطلاعات",
            })
    }

    create(): void {
        this.variableCategoryService.newVariableCategory(this.fm.value).subscribe((res) => {
            this.messageService.add({
                severity: "success",
                detail: " اطلاعات با موفقیت ثبت گردید",
            }), this.returnToListPage()
        });
        err =>
            this.messageService.add({
                severity: "error",
                detail: "خطا در ثبت اطلاعات",
            })
    }

    createAndAgain(): void {
        this.variableCategoryService.newVariableCategory(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('formula-management/variable-category');
    }


}