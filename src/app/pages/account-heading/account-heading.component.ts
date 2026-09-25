import { Component, OnInit } from '@angular/core';
import { MenuItem, MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
    selector: 'aja-account-heading',
    templateUrl: './account-heading.component.html'
})
export class AccountHeadingComponent implements OnInit {

    items: MenuItem[];
    subscription: Subscription;
    status: boolean = false;

    constructor(
        private messageService: MessageService,
    ) { }

    ngOnInit(): void {
        this.items = [{
            label: 'اطلاعات وام',
            routerLink: 'rule-engine'
        },
        {
            label: 'سرفصل های حسابداری مبلغ قابل پرداخت وام',
            routerLink: 'account-payble-val'
        },

        // {
        //     label: 'دوره های اقساط',
        //     routerLink: 'rule-installment-periods'
        // },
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
            routerLink: 'rule-loan-type-need-settlement'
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
