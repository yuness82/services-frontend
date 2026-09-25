import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MenuItem, MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
    selector: 'aja-loan-rule',
    templateUrl: './loan-rule.component.html'
})
export class LoanRuleComponent implements OnInit {

    items: MenuItem[];
    subscription: Subscription;
    status: boolean = true;

    constructor(
        private messageService: MessageService,
        private fb: FormBuilder,
    ) {}

    ngOnInit(): void {
        this.items = [{
            label: 'اطلاعات وام',
            routerLink: 'rule-engine'
        },
        {
            label: 'دوره های اقساط',
            routerLink: 'rule-installment-periods'
        },
        {
            label: 'شرایط وام',
            routerLink: 'loan-condition'
        },
        {
            label: 'بیمه',
            routerLink: 'loan-insurance'
        },
        {
            label: 'سود',
            routerLink: 'rule-gain-rate'
        },
        {
            label: 'کارمزد',
            routerLink: 'rule-fee-rate'
        },
        {
            label: 'مدارک',
            routerLink: 'rule-document-type'
        },
        {
            label: 'شرایط تسویه',
            routerLink: 'rule-remain-installment-settlment'
        },
        {
            label: 'ضامن',
            routerLink: 'rule-surety'
        },

        ];
    }

    enableSteps() {
        this.status = false;
    }
    disableSteps() {
        this.status = true;
    }

}
