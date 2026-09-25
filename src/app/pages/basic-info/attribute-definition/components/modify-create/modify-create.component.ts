import { AttributeDefinitionService } from '../../attribute-definition.service'; 
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AttributeDefinitionDataValueModel } from '../../attribute-definition-model';
@Component({
    selector: 'aja-attribute-definition-modify-create',
    templateUrl: './modify-create.component.html',
})
export class AttributeDefinitionModifyCreateComponent implements OnInit {
    fm: FormGroup;
    attributeDefinitionId: number = NaN;
    attributeDefinition;
    data: AttributeDefinitionDataValueModel = new AttributeDefinitionDataValueModel()
    filterParams: any = null;
    fieldAttributeDefinition;
    addEditValueInfo: FormGroup;
    isAddPage: boolean = false;


    constructor(
        private attributeDefinitionService: AttributeDefinitionService,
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
        this.attributeDefinitionId = param.id;
        this.activatedRoute.queryParams.subscribe((qParams) => {
            this.filterParams = qParams;
        });
    }

    modifyCreate() {
        const param = this.activatedRoute.snapshot.params;
        const attributeDefinitionId = param.id;
        if (!attributeDefinitionId)
            this.isAddPage = true;
    }


    CreateFormGroupFields() {
        this.fm = this.fb.group({
            code: [null, Validators.required],
            displayName: [null, Validators.required],
            dataType: [null, Validators.required],
        });
    }

    GetQueryParams(): void {
        this.activatedRoute.params.subscribe((params: Params) => {
            this.attributeDefinitionId = params.id;
            if (this.attributeDefinitionId) {
                this.getAttributeDefinitionById(this.attributeDefinitionId);
            }
        });
    }


    getAttributeDefinitionById(id: number | string) {
        this.attributeDefinitionService.getAttributeDefinitionById(id).subscribe((res) => {
            this.fm.patchValue(res);
        });
    }

    Affect(): void {
        switch (this.attributeDefinitionId > 0) {
            case true:
                this.edit();
                break;

            default:
                this.create();
                break;
        }
    }

    edit(): void {
        this.attributeDefinitionService.editAttributeDefinition(this.attributeDefinitionId, this.fm.value).subscribe((res) => {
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
        this.attributeDefinitionService.newAttributeDefinition(this.fm.value).subscribe((res) => {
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
        this.attributeDefinitionService.newAttributeDefinition(this.fm.value).subscribe((res) => {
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
        this.router.navigateByUrl('basic-info/attribute-definition');
    }


}